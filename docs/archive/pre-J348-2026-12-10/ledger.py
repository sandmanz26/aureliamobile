import re


def parse_journal(path):
    rows = {}
    for line in open(path, encoding='utf8'):
        m = re.match(r'^\| (J\d{3}) \| ', line)
        if not m:
            continue
        c = [x.strip() for x in line.rstrip('\n').strip().strip('|').split(' | ')]
        code = ''
        if len(c) >= 5 and re.fullmatch(r'(U\d{3}(, ?U\d{3})*|—|-|)', c[-1]):
            code = c[-1]
            text = ' | '.join(c[3:-1])
        else:
            text = ' | '.join(c[3:])
        rows[c[0]] = {'id': c[0], 'date': c[1], 'kind': c[2], 'text': text, 'code': code}
    return rows


def parse_updates(path):
    rows = {}
    for line in open(path, encoding='utf8'):
        m = re.match(r'^\| (U\d{3}) \| `?([0-9a-f]{7,})`? \| (\S+) \| ', line)
        if not m:
            continue
        body = line.rstrip('\n').strip()
        body = body[m.end():].strip()
        body = re.sub(r'\s*\|\s*$', '', body)
        rows[m.group(1)] = {'id': m.group(1), 'hash': m.group(2), 'date': m.group(3), 'body': body}
    return rows
