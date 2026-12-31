import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
import collect as c
db=c.db
assert db.execute('PRAGMA integrity_check').fetchone()[0]=='ok'
assert not db.execute('PRAGMA foreign_key_check').fetchall()
assert db.execute('SELECT count(*) FROM observation').fetchone()[0]>=355
assert db.execute('SELECT count(*) FROM series').fetchone()[0]>=160
assert db.execute('SELECT count(*) FROM watch').fetchone()[0]>=7
try:
    baseline=db.execute('select count(*) from change_log').fetchone()
    saved=db.execute("select items from watch where feed='Toronto'").fetchone()
    try:c.update('Toronto',b'empty')
    except ValueError:pass
    else:raise AssertionError('Empty source accepted')
    assert saved==db.execute("select items from watch where feed='Toronto'").fetchone()
    db.execute("DELETE FROM watch WHERE feed='Toronto'")
    db.execute("DELETE FROM change_log WHERE feed='Toronto'")
    sample=b'STREET_NUM,STREET_NAME,STREET_TYPE,PERMIT_NUM,REVISION_NUM,APPLICATION_DATE,WORK,STATUS\n900,Dufferin,ST,11,00,2026-09-30,Interior,Issued'
    c.update('Toronto',sample)
    c.update('Toronto',sample)
    assert db.execute("SELECT count(*) FROM change_log WHERE feed='Toronto'").fetchone()[0]==1
    c.update('Toronto',sample.replace(b'Issued',b'Inspection'))
    assert db.execute("SELECT count(*) FROM change_log WHERE feed='Toronto'").fetchone()[0]==3
finally:db.rollback()
print('PASS recovery, revision and deduplication')
