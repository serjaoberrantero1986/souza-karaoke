import unittest
from syllable_prepare import build_candidate


class SyllablePrepareTests(unittest.TestCase):
    def setUp(self):
        self.source = {'lines': [{'text': 'Olá mundo'}]}
        self.previous = {'lines': [{'text': 'Olá mundo', 'words': [{'text': 'Olá', 'start_ms': 0, 'end_ms': 400}, {'text': 'mundo', 'start_ms': 400, 'end_ms': 1000}]}]}
        self.raw = {'alignment': {'lines': [{'source_index': 0, 'text': 'Olá mundo', 'start_ms': 0, 'end_ms': 1000, 'tokens': [{'text': 'O', 'start_ms': 0, 'end_ms': 200}, {'text': 'lá', 'start_ms': 200, 'end_ms': 400}, {'text': 'mundo', 'start_ms': 400, 'end_ms': 1000}]}]}}

    def test_preserves_source_and_marks_candidate(self):
        result = build_candidate(self.raw, self.source, self.previous, 2000, 'vocal', 'source')
        self.assertEqual(result['lines'][0]['text'], 'Olá mundo')
        self.assertEqual(len(result['lines'][0]['syllables']), 3)
        self.assertEqual(result['precision'], 'syllable-candidate')

    def test_rejects_missing_text_and_invalid_times(self):
        self.raw['alignment']['lines'][0]['tokens'].pop()
        with self.assertRaises(ValueError):
            build_candidate(self.raw, self.source, self.previous, 2000, 'vocal', 'source')
        self.raw['alignment']['lines'][0]['tokens'].append({'text': 'mundo', 'start_ms': 1000, 'end_ms': 500})
        with self.assertRaises(ValueError):
            build_candidate(self.raw, self.source, self.previous, 2000, 'vocal', 'source')


if __name__ == '__main__':
    unittest.main()
