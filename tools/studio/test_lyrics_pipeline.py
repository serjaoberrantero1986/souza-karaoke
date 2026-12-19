import hashlib
import json
import tempfile
import unittest
import io
from unittest.mock import patch
from recording import Match, classify_match, identify
from pathlib import Path

from lyrics_pipeline import parse_lines, save_candidate, select_candidate, song_identity, preparation_candidate


class LyricsPipelineTest(unittest.TestCase):
    alternate = dict(trackName='Canção (Live)', artistName='Dupla', duration=230, id=9,
                     syncedLyrics='[00:01][04:00]Eu quero cantar agora\n[00:02]<00:02.10>Minha voz vai longe')

    def test_other_recording_only_provides_untimed_text(self):
        with tempfile.TemporaryDirectory() as folder, patch('lyrics_pipeline.lookup',
                side_effect=[[self.alternate], []]) as lookup:
            result = save_candidate(folder, dict(sourceSha256='a'*64, durationSeconds=180), 'Canção', 'Dupla')
            self.assertEqual(lookup.call_count, 2)
            self.assertEqual(result['match'], 'composition-only')
            path = Path(result['directory'])
            self.assertFalse((path/'original.lrc').exists())
            rows = ['Eu quero cantar agora', 'Minha voz vai longe', 'Eu quero cantar agora']
            self.assertEqual((path/'original.txt').read_text(encoding='utf8'), '\n'.join(rows))
            self.assertEqual(json.loads((path/'linhas.json').read_bytes()),
                             dict(format='plain', verifyVoice=True, lines=[dict(text=t) for t in rows]))

    def test_compatible_recording_wins_even_in_later_query(self):
        direct = dict(self.alternate, trackName='Cancao', duration=180, id=10, syncedLyrics='[00:01] oi')
        with tempfile.TemporaryDirectory() as folder, patch('lyrics_pipeline.lookup',
                side_effect=[[self.alternate], [direct]]):
            result = save_candidate(folder, dict(sourceSha256='a'*64, durationSeconds=180), 'Canção', 'Dupla')
            self.assertEqual(result['candidateId'], 10)
            self.assertEqual(result['precision'], 'line')

    def test_ineligible_alternatives(self):
        for change in [dict(artistName='Outro'), dict(trackName='Canção (Cover)'), dict(instrumental=True),
                       dict(duration=None), dict(syncedLyrics='[00:02] fragmento')]:
            self.assertIsNone(preparation_candidate([{**self.alternate, **change}], 'Canção', 'Dupla', 180))

    def test_composition_is_not_permission_to_reuse_timestamps(self):
        song = identify('Canção [DVD Norte]', 'A & B', 180)
        for name, duration in [('Cancao', 180), ('Cancao [DVD Sul]', 180),
                               ('Cancao (Live)', 180), ('Cancao [DVD Norte]', None),
                               ('Cancao [DVD Norte]', 184)]:
            with self.subTest(name=name, duration=duration):
                other = identify(name, 'A e B', duration)
                self.assertIs(classify_match(song, other), Match.COMPOSITION_ONLY)
                self.assertIs(classify_match(other, song), Match.COMPOSITION_ONLY)
        self.assertIs(classify_match(song, identify('Cancao [DVD Norte]', 'A e B', 183)),
                      Match.COMPATIBLE_RECORDING)

    def test_similar_names_are_insufficient_even_with_timestamps(self):
        song = identify('Minha vida', 'Artista', 180)
        for name, artist in [('Minha ida', 'Artista'), ('Minha vida', 'Artistas')]:
            self.assertIs(classify_match(song, identify(name, artist, 180)), Match.UNCERTAIN)
            item = dict(trackName=name, artistName=artist, duration=180, syncedLyrics='[00:01] texto')
            self.assertIsNone(select_candidate([item], song.title, song.artist, 180))

    def test_vague_live_result_does_not_stop_search(self):
        title = 'Canção [DVD Norte Ao Vivo em Recife]'
        vague = dict(trackName='Canção (Live)', artistName='Dupla', duration=180, syncedLyrics='[00:01] texto')
        wrong = dict(vague, trackName='Canção [DVD Sul Ao Vivo em Recife]')
        good = dict(vague, trackName='Canção (Live in Recife)', duration=182, id=42)
        with tempfile.TemporaryDirectory() as folder, patch('lyrics_pipeline.lookup',
                side_effect=[[vague, wrong], [good]]) as lookup:
            result = save_candidate(folder, dict(sourceSha256='c'*64, durationSeconds=180), title, 'Dupla')
            self.assertEqual(lookup.call_count, 2)
            self.assertEqual(result['candidateId'], 42)

    def test_recheck_before_writing_incompatible_candidate(self):
        item = dict(trackName='Canção (Remix A)', artistName='Dupla', duration=180, syncedLyrics='[00:01] texto')
        with tempfile.TemporaryDirectory() as folder:
            result = save_candidate(folder, dict(sourceSha256='d'*64, durationSeconds=180),
                                    'Canção (Remix B)', 'Dupla', lambda *_: item)
            self.assertEqual(result['status'], 'not-found')
            self.assertEqual(list(Path(folder).iterdir()), [])

    def test_brazilian_channels_keep_version_and_guest_information(self):
        cases = [
            ('Jorge & Mateus Oficial', 'Jorge e Mateus - Duas Metades - [DVD Ao Vivo em Jurerê] - (Áudio Oficial)', 'Duas Metades', ('live',)),
            ('Jorge & Mateus Oficial', 'Jorge e Mateus - Voa Beija Flor - [DVD O Mundo é Tão Pequeno]', 'Voa Beija Flor', ()),
            ('Bruno & Barretto', 'Bruno e Barretto - Lá se foi o Boi com a Corda feat. DJ Kevin', 'Lá se foi o Boi com a Corda feat. DJ Kevin', ()),
            ('Bruno & Barretto', 'Bruno e Barretto - 40 Graus de Amor | DVD "A Força do Interior"', '40 Graus de Amor', ()),
        ]
        for channel, raw, expected, versions in cases:
            with self.subTest(title=raw):
                song = identify(raw, channel)
                self.assertEqual((song.title, song.versions, song.original), (expected, versions, raw))
                self.assertEqual(song.artist, raw.split(' - ')[0])
        self.assertEqual(identify(cases[0][1], cases[0][0]).venue, 'Jurerê')

    def test_artist_equivalence_does_not_change_title_or_version_filters(self):
        item = dict(plainLyrics='Uma frase', artistName='Jorge & Mateus', trackName='Eu e você', duration=190)
        for channel in ['Jorge e Mateus Oficial', 'Jorge & Mateus - Topic', 'Jorge e Mateus Official Channel']:
            self.assertIs(select_candidate([item], 'Eu e você', channel, 190), item)
            self.assertIsNone(select_candidate([item], 'Eu e você (Ao Vivo)', channel, 190))
            self.assertIsNone(select_candidate([item], 'Eu e você', channel, 230))
        self.assertIsNone(select_candidate([item], 'Eu e você', 'Jorge Mateus', 190))
        self.assertEqual(song_identity('Eu e você — Jorge e Mateus', 'Jorge & Mateus Oficial'), ('Eu e você', 'Jorge e Mateus'))
        self.assertEqual(song_identity('Outra Banda - Música', 'Banda Oficial'), ('Outra Banda - Música', 'Banda'))

    def test_plain_lyrics_keep_repetitions_and_do_not_invent_times(self):
        raw = '[Refrão]\nEu canto\n\nEu canto\nVocê também'
        item = dict(plainLyrics=raw, syncedLyrics=None, artistName='Dupla', trackName='Cancao', duration=180)
        manifest = dict(sourceSha256='e'*64, durationSeconds=180)
        with tempfile.TemporaryDirectory() as folder:
            with patch('urllib.request.urlopen', return_value=io.BytesIO(json.dumps([item]).encode())):
                result = save_candidate(folder, manifest, 'Canção', 'Dupla')
            self.assertEqual(result['precision'], 'plain')
            directory = Path(result['directory'])
            self.assertEqual((directory/'original.txt').read_bytes(), raw.encode())
            self.assertFalse((directory/'original.lrc').exists())
            self.assertEqual(json.loads((directory/'linhas.json').read_bytes())['lines'],
                             [{'text':'Eu canto'}, {'text':'Eu canto'}, {'text':'Você também'}])
            self.assertEqual(result, save_candidate(folder, manifest, 'Canção', 'Dupla', lambda *_: self.fail()))

    def test_plain_compatibility_and_timed_priority(self):
        plain = dict(plainLyrics='Hello world', artistName='Artist', trackName='Song', duration=180)
        timed = dict(plain, syncedLyrics='[00:01] Hello world', duration=181)
        self.assertIs(select_candidate([plain, timed], 'Song', 'Artist', 180), timed)
        for change in [dict(trackName='Song (Live)'), dict(artistName='Artists'), dict(duration=230),
                       dict(plainLyrics='[Verse]\n♪'), dict(instrumental=True)]:
            self.assertIsNone(select_candidate([{**plain, **change}], 'Song', 'Artist', 180))

    def test_live_identity_and_real_search_contract_offline(self):
        title = 'Chitãozinho & Xororó — Evidências [DVD 50 Anos Ao Vivo no Radio City Music Hall - NY]'
        song = identify(title, 'Arquivo local', 242)
        self.assertEqual((song.artist, song.title, song.duration, song.versions, song.event, song.venue),
                         ('Chitãozinho & Xororó', 'Evidências', 242, ('live',), 'DVD 50 Anos', 'Radio City Music Hall - NY'))
        items = [dict(id=i, trackName=name, artistName='Chitaozinho & Xororo', duration=242,
                      syncedLyrics='[00:01.00] teste') for i, name in enumerate([
                          'Evidências', 'Evidências (Ao Vivo no Rio)', 'Evidências (Acústico)',
                          'Evidencias (Live at Radio City Music Hall - NY)'])]
        with tempfile.TemporaryDirectory() as directory, patch('urllib.request.urlopen', return_value=io.BytesIO(json.dumps(items).encode())) as http:
            result = save_candidate(directory, dict(sourceSha256='a'*64, durationSeconds=242), title, 'Arquivo local')
            self.assertEqual(result['candidateId'], 3)
            self.assertEqual(result['originalTitle'], title)
            self.assertNotIn('DVD', http.call_args.args[0].full_url)

    def test_local_name_and_ambiguous_words(self):
        self.assertEqual(song_identity('Creed – My Sacrifice (Clipe Oficial).mp3', 'Arquivo local'), ('My Sacrifice', 'Creed'))
        self.assertEqual(song_identity('Even Flow - Pearl Jam', 'Pearl Jam - Topic'), ('Even Flow', 'Pearl Jam'))
        self.assertEqual(identify('Live Forever', 'Oasis').versions, ())
        self.assertEqual(song_identity('Oasis - Live Forever.mp3', 'Arquivo local'), ('Live Forever', 'Oasis'))
        self.assertEqual(song_identity('Pearl Jam - Even Flow (Official Video)', 'PearlJamVEVO'), ('Even Flow', 'Pearl Jam'))
        self.assertEqual(identify('Canção (Com a plateia)', 'Banda').versions, ('live',))
        self.assertEqual(identify('Canção - Acústico', 'Banda').versions, ('acoustic',))
        self.assertEqual(song_identity('Canção (Parte II)', 'Banda'), ('Canção (Parte II)', 'Banda'))

    def test_no_timing_transfer_between_recordings(self):
        item = dict(trackName='Song (Live)', artistName='Artist', duration=180, syncedLyrics='[00:01] texto')
        for name in ['Song', 'Song (Remix)', 'Song (Acoustic)', 'Song (Live Acoustic)']:
            self.assertIsNone(select_candidate([item], name, 'Artist', 180))
        self.assertIsNone(select_candidate([item], 'Song (Live)', 'YouTube', 180))
        for duration in [None, False, -1, float('nan'), float('inf'), 201]:
            self.assertIsNone(select_candidate([item], 'Song (Live)', 'Artist', duration))
        self.assertIsNone(select_candidate([dict(item, duration=float('nan'))], 'Song (Live)', 'Artist', 180))

    def test_existing_live_cache_without_new_fields(self):
        with tempfile.TemporaryDirectory() as directory:
            key = hashlib.sha256(('b'*64 + '\0song ao vivo\0artist').encode()).hexdigest()
            folder = Path(directory) / key
            folder.mkdir()
            (folder/'metadata.json').write_text(json.dumps({'sourceSha256':'b'*64, 'precision':'line'}))
            for name in ['original.lrc', 'linhas.json']:
                (folder/name).touch()
            result = save_candidate(directory, dict(sourceSha256='b'*64, durationSeconds=180),
                                    'Artist - Song (Ao Vivo)', 'Artist - Topic', lambda *_: self.fail('consulta indevida'))
            self.assertEqual(result['directory'], str(folder))

    def test_title_artist_and_variant_selection(self):
        title, artist = song_identity('Artist - Song (Official Audio)', 'Artist - Topic')
        self.assertEqual((title, artist), ('Song', 'Artist'))
        items = [
            {'id': 1, 'trackName': 'Song (Live)', 'artistName': 'Artist', 'duration': 180, 'syncedLyrics': '[00:01.00] live'},
            {'id': 2, 'trackName': 'Song', 'artistName': 'Artist', 'duration': 181, 'syncedLyrics': '[00:01.00] line'},
            {'id': 3, 'trackName': 'Song', 'artistName': 'Different Artist', 'duration': 180, 'syncedLyrics': '[00:01.00] wrong'},
        ]
        self.assertEqual(select_candidate(items, title, artist, 180)['id'], 2)
        self.assertIsNone(select_candidate(items, title, artist, 500))

    def test_line_timing_is_not_claimed_as_word_timing(self):
        lines = parse_lines('[00:01.00] first\n[00:03.50] second', 5000)
        self.assertEqual([(line['start_ms'], line['end_ms']) for line in lines], [(1000, 3500), (3500, 5000)])
        self.assertEqual(lines[0]['words'], [])

    def test_preserves_original_and_reuses_cached_candidate(self):
        manifest = {'sourceSha256': hashlib.sha256(b'audio').hexdigest(), 'durationSeconds': 180}
        candidate = {'id': 5, 'duration': 180, 'syncedLyrics': '[00:01.00] original',
                     'trackName': 'Song', 'artistName': 'Artist'}
        with tempfile.TemporaryDirectory() as directory:
            first = save_candidate(directory, manifest, 'Song', 'Artist', lambda *_: candidate)
            second = save_candidate(directory, manifest, 'Song', 'Artist', lambda *_: self.fail('busca repetida'))
            self.assertEqual(first, second)
            result = next(Path(directory).iterdir())
            self.assertEqual((result / 'original.lrc').read_text(encoding='utf-8'), candidate['syncedLyrics'])
            self.assertEqual(json.loads((result / 'linhas.json').read_text(encoding='utf-8'))['format'], 'line')

    def test_missing_candidate_does_not_create_result(self):
        manifest = {'sourceSha256': hashlib.sha256(b'audio').hexdigest(), 'durationSeconds': 180}
        with tempfile.TemporaryDirectory() as directory:
            self.assertEqual(save_candidate(directory, manifest, 'Song', 'Artist', lambda *_: None)['status'], 'not-found')
            self.assertEqual(list(Path(directory).iterdir()), [])


if __name__ == '__main__': unittest.main()
