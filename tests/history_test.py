import sys
from pathlib import Path
from threading import Barrier
from unittest.mock import patch
import io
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
    try:c.update('Toronto',c.feed_items('Toronto',b'empty'))
    except ValueError:pass
    else:raise AssertionError('Empty source accepted')
    assert saved==db.execute("select items from watch where feed='Toronto'").fetchone()
    db.execute("DELETE FROM watch WHERE feed='Toronto'")
    db.execute("DELETE FROM change_log WHERE feed='Toronto'")
    sample=b'STREET_NUM,STREET_NAME,STREET_TYPE,PERMIT_NUM,REVISION_NUM,APPLICATION_DATE,WORK,STATUS\n900,Dufferin,ST,11,00,2026-09-30,Interior,Issued'
    c.update('Toronto',c.feed_items('Toronto',sample))
    c.update('Toronto',c.feed_items('Toronto',sample))
    assert db.execute("SELECT count(*) FROM change_log WHERE feed='Toronto'").fetchone()[0]==1
    c.update('Toronto',c.feed_items('Toronto',sample.replace(b'Issued',b'Inspection')))
    assert db.execute("SELECT count(*) FROM change_log WHERE feed='Toronto'").fetchone()[0]==3
finally:db.rollback()
print('PASS recovery, revision and deduplication')

# Exercise the collector with overlapping requests and a failed prior source.
mock_urls = {
    'pmz-test-a': 'https://test-a.example/sitemap.xml',
    'pmz-test-b': 'https://test-b.example/sitemap.xml',
    'pmz-test-c': 'https://test-c.example/sitemap.xml',
}
overlap = Barrier(len(mock_urls))

def mock_open(request, timeout):
    overlap.wait(timeout=5)
    host = request.host
    if host == 'test-b.example':
        raise TimeoutError()
    return io.BytesIO(f'<urlset><url><loc>https://{host}/stores/example</loc></url></urlset>'.encode())

try:
    last_good = '2020-01-01'
    saved_items = '[["https://test-b.example/stores/prior","","Prior"]]'
    db.execute('INSERT INTO watch VALUES (?,?,?,?)', ('pmz-test-b',last_good,last_good,saved_items))
    with patch.object(c,'urls',mock_urls),patch.object(c,'urlopen',mock_open),patch.object(c,'publish') as publish:
        c.main()
        publish.assert_called_once()
    assert db.execute(
        "SELECT feed FROM change_log WHERE feed LIKE 'pmz-test-%' ORDER BY rowid"
    ).fetchall() == [('pmz-test-a',),('pmz-test-c',)]
    assert db.execute(
        "SELECT checked,ok,items FROM watch WHERE feed='pmz-test-b'"
    ).fetchone() == (c.today,last_good,saved_items)
finally:
    db.rollback()
print('PASS concurrent collection, ordered history and last good snapshot')
