"""Import a licensed TMX Money feed via Firecrawl Alexandria (manual/opt-in).
No keys or provider data are written unless the operator supplies publication rights.
Bank of Canada observations use the existing free Valet collector.
"""
import argparse
from datetime import date, datetime, timedelta, timezone
import json
import math
import os
from pathlib import Path
import tempfile
from urllib.parse import urlsplit
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
TARGET = ROOT / "database/marketFeed.json"
SYMBOLS = ["PMZ.UN", "REI.UN", "CHP.UN", "SRU.UN", "FCR.UN"]
PROVIDER = "money-tmx-com"
CAPS = ["equities/quotes", "equities/price_history", "equities/filings", "equities/company_news"]


def valid_number(value):
    return type(value) in (int, float) and math.isfinite(value)


def valid_date(value, now):
    return isinstance(value, str) and date.fromisoformat(value).isoformat() == value and value <= now


def verified_url(url, hosts):
    parts = urlsplit(url)
    if parts.scheme != "https" or parts.hostname not in hosts or parts.username or parts.password:
        raise ValueError("Unapproved provider URL")
    return url


def bounded_text(value, limit=300):
    if not isinstance(value, str) or not value.strip() or len(value) > limit:
        raise ValueError("Invalid provider text")
    return value


def extract(calls, rights, now):
    if not rights or not rights.strip():
        raise ValueError("Provide documented authorization for public and derived market data")
    selected = {}
    for call in calls:
        cap = call.get("capability")
        if call.get("provider") != PROVIDER or cap not in CAPS:
            continue
        if call.get("error") or not isinstance(call.get("data"), dict):
            raise ValueError("Failed provider capability: " + cap)
        data = call["data"]
        if not valid_number(data.get("observed_at_ms")):
            raise ValueError("Missing observation timestamp")
        observed = datetime.fromtimestamp(data["observed_at_ms"]/1000, timezone.utc)
        observed_date = observed.date().isoformat()
        if observed_date > now:
            raise ValueError("Future observation")
        if cap in selected:
            raise ValueError("Duplicate capability")
        selected[cap] = (data, observed.isoformat())
    if set(selected) != set(CAPS):
        raise ValueError("All four market capabilities must succeed")
    quotes, q_at = selected[CAPS[0]]
    history, h_at = selected[CAPS[1]]
    filings, f_at = selected[CAPS[2]]
    news, n_at = selected[CAPS[3]]
    if any(x.get("symbol") != "PMZ.UN" for x in (history, filings, news)):
        raise ValueError("Wrong issuer")
    market = []
    for q in quotes["quotes"]:
        if q.get("symbol") not in SYMBOLS or q.get("exchange") != "TSX":
            raise ValueError("Unexpected market instrument")
        if not all(valid_number(q.get(k)) for k in ("price","change","change_percent","volume","prev_close")) or q["price"] <= 0 or q["prev_close"] <= 0 or q["volume"] < 0:
            raise ValueError("Invalid quote")
        market.append({k:q[k] for k in ("symbol","price","change","change_percent","volume","prev_close")} | {"url":verified_url(q["source_url"],{"money.tmx.com"})})
    if len(market)!=len(SYMBOLS) or set(q["symbol"] for q in market)!=set(SYMBOLS):
        raise ValueError("Incomplete peer quote coverage")
    bars = []
    for b in history["bars"]:
        if not valid_date(b["date"], now) or not valid_number(b["close"]) or b["close"] <= 0 or not valid_number(b["volume"]) or b["volume"] < 0:
            raise ValueError("Invalid history bar")
        bars.append({k:b[k] for k in ("date","close","volume")})
    if not bars or len({b["date"] for b in bars})!=len(bars) or history.get("adjusted") is not True:
        raise ValueError("Missing or non-adjusted price history")
    bars.sort(key=lambda r:r["date"])
    documents = []
    for f in filings["filings"]:
        if not valid_date(f["filing_date"], now):
            raise ValueError("Invalid filing date")
        documents.append({"date":f["filing_date"],"name":bounded_text(f["name"]),"category":bounded_text(f["category"]),"url":verified_url(f["pdf_url"],{"app.quotemedia.com"})})
    headlines = []
    for n in news["items"]:
        when = datetime.fromisoformat(n["datetime"])
        if not valid_date(when.date().isoformat(),now):
            raise ValueError("Invalid headline publication date")
        headlines.append({"date":when.date().isoformat(),"headline":bounded_text(n["headline"],500),"source":bounded_text(n["source"]),"url":verified_url(news["source_url"],{"money.tmx.com"})})
    if not documents or not headlines:
        raise ValueError("Unexpected empty filing or announcement response")
    return {"rights":rights.strip(),"quotes":market,"quotesObserved":q_at,"history":bars,"historyObserved":h_at,"adjusted":True,
            "filings":documents,"filingsObserved":f_at,"news":headlines,"newsObserved":n_at,
            "filingSource":verified_url(filings["source_url"],{"money.tmx.com"}),"newsSource":verified_url(news["source_url"],{"money.tmx.com"})}


def request(provider, capability, options, key):
    payload = json.dumps({"alexandria":{"provider":provider,"capability":capability,"options":options}}).encode()
    req = Request("https://api.firecrawl.dev/v2/scrape",data=payload,headers={"Authorization":"Bearer "+key,"Content-Type":"application/json"},method="POST")
    with urlopen(req,timeout=45) as response:
        raw = response.read(2_000_001)
    if len(raw) > 2_000_000:
        raise ValueError("Oversized provider result")
    result = json.loads(raw)
    calls = result.get("data",{}).get("alexandria")
    if not result.get("success") or not isinstance(calls,list) or len(calls)!=1:
        raise ValueError("Unsuccessful provider call: "+capability)
    return calls[0]


def collect(key, today):
    if not key: raise ValueError("FIRECRAWL_API_KEY is not configured")
    start = (date.fromisoformat(today)-timedelta(days=120)).isoformat()
    options = [{"symbols":SYMBOLS},{"symbol":"PMZ.UN","start":start,"end":today,"limit":85},{"symbol":"PMZ.UN","limit":25},{"symbol":"PMZ.UN","limit":20}]
    return [request(PROVIDER,cap,opts,key) for cap,opts in zip(CAPS,options)]


def publish(snapshot, target=TARGET):
    if target.exists():
        prior=json.loads(target.read_text())
        for key in ("quotesObserved","historyObserved","filingsObserved","newsObserved"):
            if prior.get(key) and prior[key]>snapshot[key]:
                raise ValueError("Observation would roll back "+key)
        if prior.get("history") and prior["history"][-1]["date"]>snapshot["history"][-1]["date"]:
            raise ValueError("History would roll back last trading date")
    with tempfile.NamedTemporaryFile("w",dir=target.parent,delete=False,encoding="utf-8") as out:
        json.dump(snapshot,out,ensure_ascii=False,indent=2)
        out.write("\n")
        path=Path(out.name)
    try:
        path.replace(target)
    finally:
        path.unlink(missing_ok=True)


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--input",type=Path,nargs="+",help="Licensed Alexandria response exports instead of billed API requests")
    args=parser.parse_args()
    rights=os.environ.get("FIRECRAWL_TMX_RIGHTS")
    if not rights or not rights.strip():
        parser.error("FIRECRAWL_TMX_RIGHTS must identify the publication and derived-use authorization")
    today=datetime.now(timezone.utc).date().isoformat()
    if args.input:
        calls=[]
        for path in args.input:
            raw=json.loads(path.read_text())
            calls.extend(raw.get("data",{}).get("alexandria",raw.get("alexandria",[])))
    else:
        calls=collect(os.environ.get("FIRECRAWL_API_KEY"),today)
    publish(extract(calls,rights,today))
    print("Imported four validated TMX capabilities; no raw review or article content stored.")


if __name__=="__main__":
    main()
