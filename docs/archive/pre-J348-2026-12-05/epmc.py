import json, sys, urllib.request, urllib.parse
for doi in sys.argv[1:]:
    q = urllib.parse.quote(f'DOI:"{doi}"')
    url = f'https://www.ebi.ac.uk/europepmc/webservices/rest/search?query={q}&resultType=core&format=json'
    try:
        d = json.load(urllib.request.urlopen(url, timeout=30))
        r = d['resultList']['result']
        if not r:
            print('##', doi, 'NOT FOUND'); continue
        r = r[0]
        print('##', doi, '|', r.get('title'), '|', r.get('journalInfo', {}).get('journal', {}).get('title'), r.get('pubYear'), '| PMID', r.get('pmid'))
        print((r.get('abstractText') or '')[:1800])
    except Exception as e:
        print('##', doi, 'ERR', e)
