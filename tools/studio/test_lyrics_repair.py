import copy
import unittest

from lyrics_repair import repair_lyrics


def example():
    return {'lines': [{'start_ms': 1000, 'end_ms': 10000, 'text': 'Olá mundo', 'words': [
        {'text': 'Olá', 'start_ms': 1000, 'end_ms': 1500},
        {'text': 'mundo', 'start_ms': 9000, 'end_ms': 10000}]}]}


def candidate(_start, _end, _text, _language):
    return [{'text': 'Olá', 'start_ms': 1000, 'end_ms': 1500},
            {'text': 'mundo', 'start_ms': 1600, 'end_ms': 2200}]


class LyricsRepairTests(unittest.TestCase):
    def test_repairs_gap_without_modifying_input(self):
        original = example()
        snapshot = copy.deepcopy(original)
        revised, report = repair_lyrics(original, 12000, candidate, lambda start, end: 0.1 if start < 2000 else 0, 'pt')
        self.assertEqual(original, snapshot)
        self.assertEqual(revised['lines'][0]['words'][-1]['start_ms'], 1600)
        self.assertEqual(report['attempts'][0]['status'], 'corrigida')
        self.assertEqual(report['attempts'][0]['old_last'], [9000, 10000])

    def test_preserves_legitimate_pause_with_original_vocal_activity(self):
        original = example()
        def should_not_align(*_args):
            self.fail('A frase com atividade vocal no tempo original não deve ser alterada.')
        revised, report = repair_lyrics(original, 12000, should_not_align, lambda start, end: 0.2, 'pt')
        self.assertEqual(revised, original)
        self.assertIn('pausa legítima', report['attempts'][0]['reason'])

    def test_reanalyzes_collision_with_next_line_after_validation(self):
        source = example()
        source['lines'].append({'start_ms': 9100, 'end_ms': 11000, 'text': 'Outra frase', 'words': [
            {'text': 'Outra', 'start_ms': 9100, 'end_ms': 9500},
            {'text': 'frase', 'start_ms': 9500, 'end_ms': 11000}]})
        revised, report = repair_lyrics(source, 12000, candidate, lambda start, end: 0.2, 'pt')
        self.assertEqual(revised['lines'][0]['words'][-1]['start_ms'], 1600)
        self.assertTrue(report['attempts'][0]['next_line_collision'])
        self.assertEqual(report['attempts'][0]['status'], 'corrigida')
        self.assertEqual(revised['lines'][1], source['lines'][1])

    def test_collision_does_not_override_other_safety_checks(self):
        source = example()
        source['lines'].append({'start_ms': 9100, 'end_ms': 11000, 'text': 'Outra', 'words': [
            {'text': 'Outra', 'start_ms': 9100, 'end_ms': 11000}]})
        wrong = lambda *args: [candidate(*args)[0], {'text': 'troca', 'start_ms': 1600, 'end_ms': 2200}]
        revised, report = repair_lyrics(source, 12000, wrong, lambda start, end: 0.2, 'pt')
        self.assertEqual(revised, source)
        self.assertEqual(report['attempts'][0]['reason'], 'texto divergente')

    def test_rejects_wrong_words_and_silent_new_position(self):
        wrong = lambda *args: [candidate(*args)[0], {'text': 'outra', 'start_ms': 1600, 'end_ms': 2200}]
        for align, activity in [(wrong, lambda start, end: 0), (candidate, lambda start, end: 0)]:
            original = example()
            revised, report = repair_lyrics(original, 12000, align, activity, 'pt')
            self.assertEqual(revised, original)
            self.assertEqual(report['attempts'][0]['status'], 'mantida')

    def test_keeps_original_when_model_fails(self):
        def failed(*_args):
            raise RuntimeError('falhou')
        original = example()
        revised, report = repair_lyrics(original, 12000, failed, lambda start, end: 0, 'pt')
        self.assertEqual(revised, original)
        self.assertIn('RuntimeError', report['attempts'][0]['reason'])

    def test_ignores_short_and_malformed_timings(self):
        source = example()
        source['lines'][0]['words'][-1]['start_ms'] = 2000
        revised, report = repair_lyrics(source, 12000, candidate, lambda start, end: 0, 'pt')
        self.assertEqual(revised, source)
        self.assertEqual(report['attempts'], [])
        source['lines'][0]['words'][-1]['start_ms'] = float('nan')
        _, report = repair_lyrics(source, 12000, candidate, lambda start, end: 0, 'pt')
        self.assertEqual(report['attempts'], [])


if __name__ == '__main__':
    unittest.main()
