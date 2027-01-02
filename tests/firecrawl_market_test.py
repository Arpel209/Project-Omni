"""Test with invented values; never bundle unlicensed market data."""
import copy
from datetime import datetime, timezone
import json
from pathlib import Path
import sys
import tempfile
import unittest
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"scripts"))
import firecrawl_market as fm

NOW="2027-01-02"
AT=datetime.fromisoformat("2027-01-02T12:00:00+00:00").timestamp()*1000
def calls():
    def wrap(cap,data):
        return {"provider":fm.PROVIDER,"capability":cap,"data":{"observed_at_ms":AT,**data}}
    url="https://money.tmx.com/en/quote/PMZ.UN"
    return [
        wrap(fm.CAPS[0],{"quotes":[{"symbol":s,"exchange":"TSX","price":25,"change":.1,"change_percent":.4,"volume":100,"prev_close":24.9,"source_url":"https://money.tmx.com/en/quote/"+s} for s in fm.SYMBOLS]}),
        wrap(fm.CAPS[1],{"symbol":"PMZ.UN","adjusted":True,"bars":[{"date":"2026-12-31","close":25,"volume":100}]}),
        wrap(fm.CAPS[2],{"symbol":"PMZ.UN","source_url":url+"/financials-filings","filings":[{"filing_date":"2026-12-31","name":"Sample filing","category":"Notice","pdf_url":"https://app.quotemedia.com/sample"}]}),
        wrap(fm.CAPS[3],{"symbol":"PMZ.UN","source_url":url+"/news","items":[{"datetime":"2026-12-31T13:00:00-05:00","headline":"Example headline","source":"Example wire","summary":"Do not store this"}]})
    ]

class MarketTest(unittest.TestCase):
    def test_projection(self):
        data=fm.extract(calls(),"Synthetic test authorization",NOW)
        self.assertEqual(len(data["quotes"]),5)
        self.assertEqual(data["history"][-1]["close"],25)
        self.assertNotIn("Do not store this",json.dumps(data))
    def test_failure(self):
        for data in (calls()[:3],copy.deepcopy(calls())):
            if len(data)==4:data[0]["data"]["quotes"][0]["source_url"]="javascript:alert(1)"
            with self.assertRaises(ValueError):fm.extract(data,"fixture",NOW)
        with self.assertRaises(ValueError):fm.extract(calls(),"",NOW)
        bad=calls();bad[1]["error"]={"code":"unavailable"}
        with self.assertRaises(ValueError):fm.extract(bad,"fixture",NOW)
    def test_atomic_and_rollback(self):
        with tempfile.TemporaryDirectory() as d:
            target=Path(d)/"market.json"
            data=fm.extract(calls(),"fixture",NOW)
            fm.publish(data,target)
            prior=target.read_bytes()
            data["quotesObserved"]="2026-12-31T00:00:00+00:00"
            with self.assertRaises(ValueError):fm.publish(data,target)
            self.assertEqual(prior,target.read_bytes())

if __name__=="__main__":unittest.main()
