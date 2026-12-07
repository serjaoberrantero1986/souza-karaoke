import hashlib
import json
import tempfile
import unittest
from pathlib import Path

from library_reader import read_package, scan_library


class LibraryReaderTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.library = Path(self.temp.name)
        self.package = self.library / 'musicas' / 'pacote'
        (self.package / 'audio').mkdir(parents=True)
        self.audio = self.package / 'audio' / 'instrumental.wav'
        self.audio.write_bytes(b'audio de teste')
        self.data = {'schemaVersion': 1, 'id': 'pacote', 'title': 'Canção', 'artist': 'Artista',
                     'durationMs': 1000, 'createdAt': '2026-12-07T12:00:00Z',
                     'updatedAt': '2026-12-07T12:00:00Z', 'source': {'type': 'local'},
                     'status': 'ready', 'assets': {'instrumental': {'path': 'audio/instrumental.wav', 'status': 'ready'}}}
        self.save()

    def save(self):
        (self.package / 'manifesto.json').write_text(json.dumps(self.data), encoding='utf-8')

    def test_ready_and_scan_are_read_only(self):
        before = {p.relative_to(self.library): p.read_bytes() for p in self.library.rglob('*') if p.is_file()}
        result = scan_library(self.library)
        self.assertTrue(result['available'])
        self.assertEqual(result['packages'][0]['classification'], 'ready')
        self.assertEqual(before, {p.relative_to(self.library): p.read_bytes() for p in self.library.rglob('*') if p.is_file()})

    def test_missing_empty_and_bad_hash_are_partial(self):
        self.audio.unlink()
        self.assertEqual(read_package(self.package)['classification'], 'partial')
        self.audio.write_bytes(b'')
        self.assertEqual(read_package(self.package)['classification'], 'partial')
        self.audio.write_bytes(b'audio de teste')
        self.data['assets']['instrumental']['sha256'] = hashlib.sha256(b'outro').hexdigest()
        self.save()
        self.assertEqual(read_package(self.package)['classification'], 'partial')

    def test_future_version_is_not_read_as_ready(self):
        self.data['schemaVersion'] = 2
        self.save()
        self.assertEqual(read_package(self.package)['classification'], 'unsupported')

    def test_traversal_and_windows_absolute_paths_rejected(self):
        for path in ('../fora.wav', '/fora.wav', 'C:/fora.wav', 'audio\\instrumental.wav', 'audio/../fora.wav', 'audio/arquivo:outro.wav'):
            with self.subTest(path=path):
                self.data['assets']['instrumental']['path'] = path
                self.save()
                self.assertEqual(read_package(self.package)['classification'], 'invalid')

    def test_symlink_resource_rejected_when_supported(self):
        link = self.package / 'audio' / 'link.wav'
        try:
            link.symlink_to(self.audio)
        except OSError:
            self.skipTest('Criação de links indisponível neste computador.')
        self.data['assets']['instrumental']['path'] = 'audio/link.wav'
        self.save()
        self.assertEqual(read_package(self.package)['classification'], 'invalid')

    def test_invalid_json_and_malformed_fields(self):
        (self.package / 'manifesto.json').write_text('{', encoding='utf-8')
        self.assertEqual(read_package(self.package)['classification'], 'invalid')
        self.data['status'] = []
        self.save()
        self.assertEqual(read_package(self.package)['classification'], 'invalid')

    def test_unavailable_asset_and_missing_library(self):
        self.data['assets']['backingVocal'] = {'status': 'unavailable'}
        self.save()
        self.assertEqual(read_package(self.package)['classification'], 'ready')
        self.assertFalse(scan_library(self.library / 'ausente')['available'])


if __name__ == '__main__':
    unittest.main()
