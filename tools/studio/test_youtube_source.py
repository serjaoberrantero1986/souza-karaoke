import sys
import tempfile
import types
import unittest
from pathlib import Path
from unittest.mock import patch

import youtube_source


class YoutubeSourceTest(unittest.TestCase):
    def test_search_prioritizes_original_and_skips_invalid_ids(self):
        class FakeYoutube:
            def __init__(self, options): pass
            def __enter__(self): return self
            def __exit__(self, *args): pass
            def extract_info(self, query, download):
                self_query.append(query)
                return {"entries": [
                    {"id": "aaaaaaaaaaa", "title": "Song karaoke", "duration": 200},
                    {"id": "bbbbbbbbbbb", "title": "Song official audio", "uploader": "Artist - Topic", "duration": 210},
                    {"id": "ccccccccccc", "title": "Song acoustic official audio", "duration": 210},
                    {"id": "ddddddddddd", "title": "Song slowed down official audio", "duration": 210},
                    {"id": "invalid", "title": "Invalid"},
                ]}
        self_query = []
        with patch.dict(sys.modules, {"yt_dlp": types.SimpleNamespace(YoutubeDL=FakeYoutube)}):
            result = youtube_source.search("Artist Song")
        self.assertEqual(result[0]["id"], "bbbbbbbbbbb")
        self.assertEqual({item["id"] for item in result[1:]}, {"aaaaaaaaaaa", "ccccccccccc", "ddddddddddd"})
        self.assertIn("official audio", self_query[0])

    def test_existing_valid_cache_is_reused(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            cache = root / "youtube-sources"
            cache.mkdir()
            source = cache / "aaaaaaaaaaa.wav"
            source.write_bytes(b"test")
            with patch.object(youtube_source, "DATA", root), patch.object(youtube_source, "validate_audio") as validate, patch.dict(sys.modules, {"yt_dlp": types.SimpleNamespace()}):
                self.assertEqual(youtube_source.prepare("aaaaaaaaaaa"), source)
                validate.assert_called_once_with(source)

    def test_invalid_identifier_is_rejected(self):
        with self.assertRaises(ValueError):
            youtube_source.prepare("../invalido")

    def test_download_is_converted_before_publishing(self):
        class FakeYoutube:
            def __init__(self, options): self.options = options
            def __enter__(self): return self
            def __exit__(self, *args): pass
            def extract_info(self, url, download):
                self.filename = Path(self.options['outtmpl'].replace('%(ext)s', 'm4a'))
                self.filename.write_bytes(b'input')
                return {}
            def prepare_filename(self, info): return str(self.filename)
        def convert(command, **kwargs): Path(command[-1]).write_bytes(b'converted')
        with tempfile.TemporaryDirectory() as directory:
            with patch.object(youtube_source, 'DATA', Path(directory)), patch.object(youtube_source, 'prepare_ffmpeg', return_value='ffmpeg'), patch.object(youtube_source, 'validate_audio'), patch.object(youtube_source.subprocess, 'run', side_effect=convert), patch.dict(sys.modules, {'yt_dlp': types.SimpleNamespace(YoutubeDL=FakeYoutube)}):
                result = youtube_source.prepare('aaaaaaaaaaa')
                self.assertEqual(result.read_bytes(), b'converted')
                self.assertEqual(list(result.parent.iterdir()), [result])


if __name__ == "__main__":
    unittest.main()
