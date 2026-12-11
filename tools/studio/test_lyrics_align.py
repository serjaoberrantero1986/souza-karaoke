import json
import tempfile
import unittest
from pathlib import Path
from types import SimpleNamespace

from lyrics_align import align, convert_alignment


class LyricsAlignTest(unittest.TestCase):
    def test_word_timing_and_invalid_times(self):
        result = SimpleNamespace(segments=[SimpleNamespace(words=[
            SimpleNamespace(word='hello', start=.1, end=.5),
            SimpleNamespace(word='world', start=.6, end=1.1),
            SimpleNamespace(word='invalid', start=5, end=10),
        ])])
        lines = convert_alignment(result, 2000)
        self.assertEqual([(word['start_ms'], word['end_ms']) for word in lines[0]['words']], [(100, 500), (600, 1100)])

    def test_original_remains_and_different_vocal_is_not_overwritten(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            vocal = root / 'vocal.wav'; vocal.write_bytes(b'audio')
            original = root / 'linhas.json'; original.write_text(json.dumps({'lines': [{'text': 'hello world'}]}), encoding='utf-8')
            class Model:
                def align(self, *args, **kwargs):
                    return SimpleNamespace(segments=[SimpleNamespace(words=[SimpleNamespace(word='hello', start=.1, end=.5)])])
            self.assertEqual(align(root, vocal, 2000, Model()), 'word')
            self.assertEqual(align(root, vocal, 2000, None), 'word')
            self.assertEqual(json.loads(original.read_text(encoding='utf-8'))['lines'][0]['text'], 'hello world')
            self.assertEqual(json.loads((root / 'palavras.json').read_text(encoding='utf-8'))['lines'][0]['text'], 'hello world')
            output = (root / 'palavras.json').read_bytes()
            vocal.write_bytes(b'other')
            with self.assertRaises(ValueError): align(root, vocal, 2000, Model())
            self.assertEqual((root / 'palavras.json').read_bytes(), output)


if __name__ == '__main__': unittest.main()
