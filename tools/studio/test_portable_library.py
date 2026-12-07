import hashlib
import json
import tempfile
import unittest
from pathlib import Path

from portable_library import publish, projects_dir
from project_reuse import find_project


class PortableLibraryTest(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.root = Path(self.temp.name)
        self.library = self.root / 'biblioteca'
        self.library.mkdir()
        self.job = self.root / ('a' * 32)
        self.job.mkdir()
        self.cache = self.root / 'cache'
        self.cache.mkdir()
        self.source = self.cache / 'aaaaaaaaaaa.wav'
        self.source.write_bytes(b'source')
        self.manifest = {'schemaVersion': 1, 'status': 'completed', 'source': str(self.source),
                         'sourceSha256': hashlib.sha256(b'source').hexdigest(),
                         'selection': {'startSeconds': 0, 'durationSeconds': None},
                         'models': {'vocals': 'v', 'choir': 'c'},
                         'stems': {'Instrumental': 'i.wav', 'Voz principal (candidata)': 'v.wav', 'Coral (candidato)': 'c.wav'}}
        for name in ('i.wav', 'v.wav', 'c.wav'): (self.job / name).write_bytes(b'audio')
        self.write_manifest()
    def tearDown(self): self.temp.cleanup()
    def write_manifest(self): (self.job / 'manifest.json').write_text(json.dumps(self.manifest), encoding='utf-8')

    def test_restore_by_video_id_without_original_or_cache(self):
        saved = publish(self.library, self.job, 'aaaaaaaaaaa', self.cache)
        self.source.unlink()
        found = find_project(projects_dir(self.library), None, False, lambda path, ref=None: object(), 'v', 'c', 'aaaaaaaaaaa')
        self.assertEqual(found, saved)
        self.assertEqual((self.job / 'manifest.json').read_text(encoding='utf-8'), json.dumps(self.manifest))

    def test_existing_destination_is_never_overwritten(self):
        saved = publish(self.library, self.job)
        (saved / 'i.wav').write_bytes(b'preserve')
        with self.assertRaises(FileExistsError): publish(self.library, self.job)
        self.assertEqual((saved / 'i.wav').read_bytes(), b'preserve')

    def test_missing_asset_does_not_publish(self):
        (self.job / 'v.wav').unlink()
        with self.assertRaises(ValueError): publish(self.library, self.job)
        self.assertFalse((projects_dir(self.library) / self.job.name).exists())

    def test_wrong_video_does_not_publish(self):
        with self.assertRaises((FileNotFoundError, ValueError)): publish(self.library, self.job, 'bbbbbbbbbbb', self.cache)
        self.assertFalse((projects_dir(self.library) / self.job.name).exists())

    def test_altered_audio_is_not_reused(self):
        saved = publish(self.library, self.job, 'aaaaaaaaaaa', self.cache)
        (saved / 'i.wav').write_bytes(b'other')
        found = find_project(projects_dir(self.library), None, False, lambda path, ref=None: object(), 'v', 'c', 'aaaaaaaaaaa')
        self.assertIsNone(found)


if __name__ == '__main__': unittest.main()
