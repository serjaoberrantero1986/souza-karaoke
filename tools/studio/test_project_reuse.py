import hashlib
import json
import tempfile
import unittest
from pathlib import Path

from project_reuse import find_project


class ProjectReuseTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.root = Path(self.tmp.name)
        self.source = self.root / 'source.mp3'
        self.source.write_bytes(b'source')
        self.job = self.root / 'jobs' / 'project'
        self.job.mkdir(parents=True)
        self.manifest = {'schemaVersion': 1, 'status': 'completed',
                         'sourceSha256': hashlib.sha256(b'source').hexdigest(),
                         'selection': {'startSeconds': 0, 'durationSeconds': None},
                         'models': {'vocals': 'v', 'choir': 'c'},
                         'stems': {'Instrumental': 'i.wav', 'Voz principal (candidata)': 'v.wav', 'Coral (candidato)': 'c.wav'}}
        for name in ('i.wav', 'v.wav', 'c.wav'):
            (self.job / name).write_bytes(b'audio')
        self.save()

    def tearDown(self): self.tmp.cleanup()
    def save(self): (self.job / 'manifest.json').write_text(json.dumps(self.manifest), encoding='utf-8')
    def find(self): return find_project(self.root / 'jobs', self.source, False, lambda path, reference=None: object(), 'v', 'c')

    def test_complete_same_source_is_reused(self):
        self.assertEqual(self.find(), self.job)

    def test_incomplete_or_different_source_is_not_reused(self):
        (self.job / 'v.wav').unlink()
        self.assertIsNone(self.find())
        (self.job / 'v.wav').write_bytes(b'audio')
        self.source.write_bytes(b'other')
        self.assertIsNone(self.find())

    def test_portable_original_wav_reuses_project_without_original_mp3(self):
        original = self.job / 'original.wav'
        original.write_bytes(b'decoded-original')
        self.manifest['stems']['Original'] = 'original.wav'
        self.manifest['portableSha256'] = {name: hashlib.sha256((self.job / name).read_bytes()).hexdigest() for name in ('original.wav', 'i.wav', 'v.wav', 'c.wav')}
        self.save()
        self.source.unlink()
        self.assertEqual(find_project(self.root / 'jobs', original, False, lambda path, reference=None: object(), 'v', 'c'), self.job)
        original.write_bytes(b'changed')
        self.assertIsNone(find_project(self.root / 'jobs', original, False, lambda path, reference=None: object(), 'v', 'c'))

    def test_partial_selection_and_different_models_are_not_reused(self):
        self.manifest['selection']['durationSeconds'] = 10
        self.save()
        self.assertIsNone(self.find())
        self.manifest['selection']['durationSeconds'] = None
        self.manifest['models']['vocals'] = 'other'
        self.save()
        self.assertIsNone(self.find())

    def test_paths_outside_project_are_rejected(self):
        self.manifest['stems']['Instrumental'] = '../source.mp3'
        self.save()
        self.assertIsNone(self.find())

    def test_failed_or_corrupted_manifest_is_ignored(self):
        self.manifest['status'] = 'failed'
        self.save()
        self.assertIsNone(self.find())
        (self.job / 'manifest.json').write_text('{', encoding='utf-8')
        self.assertIsNone(self.find())


if __name__ == '__main__': unittest.main()
