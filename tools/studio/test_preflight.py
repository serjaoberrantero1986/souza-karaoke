import contextlib
import io
import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

import separate
from lyrics_pipeline import preflight, select_candidate


class PreflightTest(unittest.TestCase):
    item = dict(trackName='Song', artistName='Artist', duration=180, syncedLyrics='[00:01] texto')

    def test_stops_before_download_and_separation(self):
        with tempfile.TemporaryDirectory() as folder, patch.object(separate, 'DATA', Path(folder)), \
                patch('youtube_source.prepare') as download, patch('separate.process') as process, \
                patch('sys.argv', ['worker', '--youtube-id', 'abcdefghijk', '--lyrics-title', 'Song',
                                   '--lyrics-artist', 'Artist', '--track-seconds', '180']):
            for response, code in [(io.BytesIO(b'[]'), 'lyrics-not-found'), (TimeoutError(), 'lyrics-service'),
                                   (io.BytesIO(b'{}'), 'lyrics-service'),
                                   (io.BytesIO(b'[{"plainLyrics":"abc"}]'), 'lyrics-uncertain')]:
                with patch('urllib.request.urlopen', side_effect=[response, io.BytesIO(b'[]')]), contextlib.redirect_stdout(io.StringIO()) as log:
                    separate.main()
                    self.assertIn('LetraDiagnostico: ' + code, log.getvalue())
                    self.assertIn('LetraStatus: blocked', log.getvalue())
            download.assert_not_called()
            process.assert_not_called()

    def test_local_audio_without_duration_stops_before_separation(self):
        import wave
        with tempfile.TemporaryDirectory() as folder, patch.object(separate, 'DATA', Path(folder)), \
                patch('separate.process') as process, patch('lyrics_pipeline.lookup', return_value=[self.item]), \
                contextlib.redirect_stdout(io.StringIO()) as log:
            audio = Path(folder) / 'Artist - Song.wav'
            with wave.open(str(audio), 'wb') as stream:
                stream.setparams((1, 2, 8000, 0, 'NONE', ''))
                stream.writeframes(bytes(16000))
            with patch('sys.argv', ['worker', str(audio), '--lyrics-title', audio.stem, '--lyrics-artist', 'Arquivo local']):
                separate.main()
            process.assert_not_called()
            self.assertIn('LetraDiagnostico: lyrics-uncertain', log.getvalue())

    def test_unknown_duration_resumes_only_unused_queries(self):
        with patch('lyrics_pipeline.lookup', return_value=[self.item]) as lookup:
            results, reason = preflight('Song', 'Artist')
            self.assertFalse(reason)
            lookup.assert_called_once_with('Artist Song')
            self.assertFalse(preflight('Song', 'Artist', 180, results)[1])
            lookup.assert_called_once()
            self.assertEqual(preflight('Song', 'Artist', 250, results)[1], 'lyrics-uncertain')
            self.assertFalse(preflight('Song', 'Artist', 180, results)[1])
            self.assertEqual(preflight('Song', 'YouTube', 180)[1], 'lyrics-uncertain')
            self.assertEqual([c.args[0] for c in lookup.call_args_list], ['Artist Song', 'Song'])

    def test_guest_removed_only_for_search(self):
        title = 'Lá se foi o Boi com a Corda feat. DJ Kevin'
        artist = 'Bruno e Barretto'
        row = dict(self.item, id=3, trackName='Lá Se Foi O Boi Com A Corda (feat. DJ Kevin)', artistName='Bruno & Barretto')
        with patch('lyrics_pipeline.lookup', side_effect=[[], [], [], [row]]) as lookup:
            results, reason = preflight(title, artist, 180)
            self.assertFalse(reason)
            self.assertEqual(lookup.call_args.args[0], 'Bruno & Barretto Lá se foi o Boi com a Corda')
            self.assertIs(select_candidate(results, title, artist, 180), row)

    def test_title_only_filters_wrong_artist_and_version(self):
        with patch('lyrics_pipeline.lookup', side_effect=[[dict(self.item, trackName='Song (Live)')],
                                                        [dict(self.item, artistName='Other')]]) as lookup:
            self.assertEqual(preflight('Song', 'Artist', 180)[1], 'lyrics-uncertain')
            self.assertEqual(lookup.call_args.args[0], 'Song')

    def test_no_duplicate_queries_or_retries_after_service_failure(self):
        with patch('lyrics_pipeline.lookup', side_effect=[[], TimeoutError()]) as lookup:
            self.assertEqual(preflight('Song feat. Guest', 'A & B', 180)[1], 'lyrics-service')
            self.assertEqual(lookup.call_count, 2)
        with patch('lyrics_pipeline.lookup', return_value=[]) as lookup:
            self.assertEqual(preflight('Song feat. Guest', 'A & B', 180)[1], 'lyrics-not-found')
            self.assertEqual(len(set(c.args[0] for c in lookup.call_args_list)), 5)
            self.assertEqual(lookup.call_count, 5)

    def test_existing_audio_fetches_once_then_works_offline(self):
        with tempfile.TemporaryDirectory() as folder, patch.object(separate, 'DATA', Path(folder)), \
                patch('project_reuse.find_project', return_value=Path(folder)), \
                patch('separate.process') as process, patch('lyrics_pipeline.lookup', return_value=[self.item]) as lookup, \
                patch('sys.argv', ['worker', 'source.wav', '--lyrics-title', 'Song', '--lyrics-artist', 'Artist']), \
                contextlib.redirect_stdout(io.StringIO()) as log:
            manifest = dict(sourceSha256='c'*64, durationSeconds=180, stems={})
            (Path(folder)/'manifest.json').write_text(json.dumps(manifest))
            separate.main()
            separate.main()
            lookup.assert_called_once()
            process.assert_not_called()
            self.assertEqual(log.getvalue().count('LetraStatus: line'), 2)
