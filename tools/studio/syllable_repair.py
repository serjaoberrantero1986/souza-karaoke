"""Conservative timing candidates based on a complete word alignment."""
import copy
import unicodedata


def key(text):
    return ''.join(c for c in unicodedata.normalize('NFKD', text.casefold()) if c.isalnum())


def repair(document, previous):
    result = copy.deepcopy(document)
    rows = result['alignment']['lines']
    for row in rows:
        tokens = row.get('tokens', [])
        if not tokens or not (row['end_ms'] - row['start_ms'] < len(tokens) * 90 or any(t['end_ms'] - t['start_ms'] > 2000 for t in tokens)):
            continue
        index = row['source_index']
        if not 0 <= index < len(previous.get('lines', [])) or '(' in row['text'] or ')' in row['text']:
            continue
        if any(other is not row and other['start_ms'] < row['end_ms'] and other['end_ms'] > row['start_ms'] for other in rows):
            continue
        words = previous['lines'][index].get('words', [])
        if not words or key(row['text']) != ''.join(key(word['text']) for word in words):
            continue
        groups, pos = [], 0
        for word in words:
            expected, current, group = key(word['text']), '', []
            while pos < len(tokens) and len(current) < len(expected):
                item = tokens[pos]; current += key(item['text']); group.append(item); pos += 1
            if current != expected or not group:
                break
            groups.append((word, group))
        if len(groups) != len(words) or pos != len(tokens):
            continue
        if any(not (0 <= word['start_ms'] < word['end_ms']) for word in words) or any(b['start_ms'] < a['end_ms'] for a, b in zip(words, words[1:])):
            continue
        if any(other is not row and other['source_index'] not in (index - 1, index + 1) and other['start_ms'] < words[-1]['end_ms'] and other['end_ms'] > words[0]['start_ms'] for other in rows):
            continue
        for word, group in groups:
            length = word['end_ms'] - word['start_ms']
            weights = [max(1, len(key(item['text']))) for item in group]
            cursor, total = 0, sum(weights)
            for item, weight in zip(group, weights):
                item['start_ms'] = word['start_ms'] + round(length * cursor / total)
                cursor += weight
                item['end_ms'] = word['start_ms'] + round(length * cursor / total)
                item['timing_source'] = 'estimated_from_word'
        row['start_ms'], row['end_ms'] = words[0]['start_ms'], words[-1]['end_ms']
    return result
