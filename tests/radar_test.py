import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from signals import classify,local
from language import extract
assert not local('scarborough-town-centre-scarborough-on','Scarborough Town Centre redevelopment in Yorkshire')
assert classify('New shopping mall for sale')=='Marketing lead'
assert classify('Retail site sold')=='Outcome to verify'
assert not classify('Retailer expands')
assert extract('Primaris may change guidance.\fConditional outlook')[1]['Guidance']==[2,[1,2]]
try:extract('Unexpected response')
except ValueError:pass
else:raise AssertionError()
print('PASS signal and filing checks')
