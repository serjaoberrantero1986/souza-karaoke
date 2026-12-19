import unittest
from lyric_integrity import recover, regions, possible_choir
from lyrics_pipeline import reference_pairs
from recording import identify


def line(text, start):
    return dict(text=text, start_ms=start, end_ms=start+400, words=[],
                syllables=[dict(text=w, start_ms=start+i*100, end_ms=start+i*100+100)
                           for i,w in enumerate(text.split())])


class IntegrityTest(unittest.TestCase):
    def setUp(self):
        a, b = 'one two three four', 'five six seven eight'
        self.lines = [line(a, 0), line(b, 500), line(a, 2000)]
        self.words = [(w, 2000+i*100, 2100+i*100, .9) for i,w in enumerate((a+' '+b).split())]

    def test_repeat_and_idempotence(self):
        result = recover(self.lines, self.words, 5000)
        self.assertEqual(len(result), 4)
        self.assertEqual(result[-1]['end_ms'], 2800)
        self.assertIs(recover(result, self.words, 5000), result)
        self.assertEqual(len(self.lines), 3)

    def test_unconfirmed_or_overlapping(self):
        for words in [self.words[:-1], [(w,a,b,.1) for w,a,b,_ in self.words]]:
            self.assertIs(recover(self.lines, words, 5000), self.lines)
        self.lines.append(line('another line of text', 2600))
        self.assertIs(recover(self.lines, self.words, 5000), self.lines)

    def test_gaps_and_overlap(self):
        self.assertFalse(list(regions(self.lines, 2500)))
        self.assertTrue(list(regions(self.lines, 9000)))
        self.lines[0]['end_ms'] = 1600
        self.assertTrue(list(regions(self.lines, 2500)))

    def test_intro_and_alternate_without_source_times(self):
        a,b = [row['text'] for row in self.lines[:2]]
        item = dict(trackName='Song (Live)', artistName='Artist', duration=181,
                    plainLyrics=a+'\n'+b+'\n'+'more than four words')
        rows = [line(b, 2400)]
        refs = reference_pairs([item], identify('Song','Artist',180), rows)
        self.assertEqual(recover(rows, self.words, 5000, refs)[0]['text'], a)
        self.assertEqual(reference_pairs([item], identify('Song','Other',180), rows), [])
        self.assertIs(recover(rows, self.words[:-1], 5000, refs), rows)
        tail = [line(a, 2000)]
        self.assertEqual(recover(tail, self.words, 5000, refs)[1]['text'], b)

    def test_short_overlap_only_flagged_with_dominant_lead(self):
        import numpy as np
        lead = np.ones(40000)*.08
        self.lines[0]['end_ms'] = 652
        self.assertTrue(possible_choir(lead,lead,500,652))
        self.assertFalse(list(regions(self.lines,2500,lead,lead)))
        self.assertTrue(list(regions(self.lines,2500,lead,lead*.01)))
