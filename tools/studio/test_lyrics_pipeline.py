import hashlib
import json
import tempfile
import unittest
from pathlib import Path

from lyrics_pipeline import parse_lines, save_candidate, select_candidate, song_identity


class LyricsPipelineTest(unittest.TestCase):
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
        candidate = {'id': 5, 'duration': 180, 'syncedLyrics': '[00:01.00] original'}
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
