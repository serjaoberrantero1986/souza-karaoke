import json
import tempfile
import unittest
from pathlib import Path
from types import SimpleNamespace

from lyrics_align import align, convert_alignment, voice_metrics


class LyricsAlignTest(unittest.TestCase):
    def test_each_chorus_is_counted_only_once(self):
        chorus = ' minha vida minha voz'
        text = 'hoje canto para todos' + chorus
        self.assertFalse(voice_metrics(text, text)['unmatchedRepeat'])
        self.assertTrue(voice_metrics(text + chorus, text)['unmatchedRepeat'])
        self.assertTrue(voice_metrics(text, text + chorus)['unmatchedRepeat'])
        bridge = ' outro verso pelo caminho'
        self.assertTrue(voice_metrics(text + bridge + ' ' + text, text + bridge)['unmatchedRepeat'])

    def test_missing_section_blocks_publication_even_with_high_coverage(self):
        text = ' '.join(map(str, range(90)))
        heard = ' '.join(map(str, range(12, 90)))
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            vocal = root/'voice.wav'
            vocal.write_bytes(b'voice')
            (root/'linhas.json').write_text(json.dumps(dict(format='plain', verifyVoice=True, lines=[dict(text=text)])))
            for transcript in [heard, 'different song', '']:
                model = SimpleNamespace(transcribe=lambda *args, **kwargs: SimpleNamespace(text=transcript))
                with self.assertRaises(ValueError):
                    align(root, vocal, 2000, model)
                self.assertFalse((root/'palavras.json').exists())

    def test_verified_text_uses_local_times(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            vocal = root/'voice.wav'
            vocal.write_bytes(b'voice')
            (root/'linhas.json').write_text(json.dumps(dict(format='plain', verifyVoice=True, lines=[dict(text='hello')])))
            result = SimpleNamespace(segments=[SimpleNamespace(words=[SimpleNamespace(word='hello', start=.1, end=.5)])])
            model = SimpleNamespace(transcribe=lambda *a, **k: SimpleNamespace(text='hello'), align=lambda *a, **k: result)
            align(root, vocal, 2000, model)
            output = json.loads((root/'palavras.json').read_bytes())
            self.assertEqual(output['voiceCheck']['textCoverage'], 1)
            self.assertEqual(output['lines'][0]['start_ms'], 100)

    def test_partial_words_from_plain_text_need_syllables(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            vocal = root / 'voice.wav'
            vocal.write_bytes(b'voice')
            (root / 'linhas.json').write_text(json.dumps({'format': 'plain', 'lines': [{'text':'hello world'}]}))
            result = SimpleNamespace(segments=[SimpleNamespace(words=[SimpleNamespace(word='hello', start=.1, end=.5)])])
            align(root, vocal, 2000, SimpleNamespace(align=lambda *args, **kwargs: result))
            self.assertTrue(json.loads((root / 'palavras.json').read_bytes())['requiresSyllables'])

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
