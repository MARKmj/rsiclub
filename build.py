import csv,json,pathlib
p=pathlib.Path('public')
rows=list(csv.reader((p/'RSI100.csv').open(encoding='utf-8-sig')))[1:]
assert len(rows)==100 and all(len(r)==12 and r[9].startswith('https://') for r in rows)
(p/'papers.json').write_text(json.dumps(rows,ensure_ascii=False))
