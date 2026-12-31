import sqlite3
from pathlib import Path
db = sqlite3.connect(':memory:')
db.executescript((Path(__file__).resolve().parents[1]/'database/schema.sql').read_text())
db.execute("INSERT INTO property VALUES ('p','Sample','City')")
db.execute("INSERT INTO document VALUES ('d','https://example.org',NULL,'2026-12-30')")
for value, source, prior in [(19,'d',None),(20,'d',1),(21,'missing',2)]:
    try:
        db.execute("INSERT INTO observation VALUES(NULL,'p','noi',NULL,'2026-09-30',?,'CAD M','gross',?,'p19','reported',?)",(value,source,prior))
    except sqlite3.IntegrityError:
        assert source == 'missing'
    else:
        assert source == 'd'
assert db.execute('SELECT value FROM observation ORDER BY id').fetchall()==[(19,),(20,)]
print('PASS schema, source integrity and revision history')
