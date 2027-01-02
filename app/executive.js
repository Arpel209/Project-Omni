// Public-data executive research; no internal operating estimates are represented as facts.
const execTargetSource='https://investors.primarisreit.com/English/news/news-details/2026/Primaris-REIT-to-Share-Insights-to-Future-Growth-and-Provide-New-Three-Year-Performance-Targets-at-Investor-Day/default.aspx'
const execRosterSource='https://s205.q4cdn.com/303814843/files/content_files/PrimarisREIT_Q32026_QrtReport-FINAL.pdf#page=130'
const execWorkspaces=['Command Centre','Portfolio','Investments','Leasing','Capital Markets','Research']
let execTab=0,execRegion='all',oracleFilter='review',oracleSearch='',genomeSearch='sephora',genomeRegion='all',genomeKey='sephora'
const execRoles=[
 ['Alex Avery',0,'Strategy, target delivery and capital allocation'],['Patrick Sullivan',1,'Occupancy, productivity and operational opportunities'],
 ['Rags Davloor',4,'Refinancing, coverage and funding'],['Julian Schonfeldt',2,'Acquisitions, sellers and capital recycling'],
 ['Mordecai Bobrowsky',5,'Legal and regulatory research'],['Leslie Buist',4,'Financial reconciliations and historical comparability'],
 ['Graham Procter',1,'Asset valuation and operating upside'],['Leigh Murray',3,'National retailer opportunities'],
 ['Stephen Roy',1,'Development and land diligence'],['Claire Mahaney',5,'Investor and sustainability intelligence'],
 ['Wilson Chung',2,'Valuation and transaction comparables'],['Sarah Senisterra',5,'Industry workforce context'],
 ['Joseph Martino',5,'Data reliability and source coverage'],['Shelley Ochoa',4,'Cost and expense context'],
 ['Kathleen Girardeau',1,'Mall-level operations'],['Craig McLellan',3,'Western Canada leasing','west'],['Lauren Robbers',3,'Eastern Canada leasing','east']
]
const execEsc=cleanHTML
const execJump=(label,action)=>'<button class="execJump" onclick="'+action+'">'+execEsc(label)+' <span aria-hidden="true">↗</span></button>'
const execDate=()=>newsSnapshot().asOf||'Unavailable'
const execPrice=()=>investorPrice??savedCompanyClose.price
const execMarketBasis=()=>investorPrice===null?'Saved close · '+savedCompanyClose.label:'Browser-entered price · not an automated quote'
const execMarket=()=>publicData.bonds.rows.at(-1)
const execMoney=n=>Number.isFinite(n)?moneyM(n):'Unavailable'
const execFinite=n=>typeof n==='number'&&Number.isFinite(n)
const execSource=(url,label)=>publicLink(url,label)
const execPill=(label,value)=>'<div class="execMetric"><small>'+execEsc(label)+'</small><strong>'+execEsc(String(value))+'</strong></div>'
const execPanel=(label,body)=>'<section class="execPanel"><h2>'+execEsc(label)+'</h2>'+body+'</section>'
const execRegionMatch=(province,region)=>region==='all'||(region==='west'?['BC','AB','SK','MB'].includes(province):['ON','QC','NB','NS','PE','NL'].includes(province))
const execRegionOptions={all:'Canada',west:'Western Canada',east:'Eastern Canada'}
const execProvince=a=>a.city.slice(-2)
function execSetTab(i){execTab=i;show(17)}
function execRole(i){const r=execRoles[i];if(r[3]){genomeRegion=r[3];execRegion=r[3]}else{genomeRegion='all';execRegion='all'}execSetTab(r[1])}
function execRoleSelector(){return '<label class="execRole">Executive perspective <select aria-label="Executive perspective" onchange="execRole(+this.value)"><option value="" disabled selected>Choose a role</option>'+execRoles.map(([name,,focus],i)=>'<option value="'+i+'">'+execEsc(name+' · '+focus)+'</option>').join('')+'</select></label>'}
function execTargets(){
 const latest=series[3436].at(-1),noigrowth=3.1,ffogrowth=delta(series[3450].at(-1),series[3450][3]),payout=series[3451].at(-1),leverage=series[3455].at(-1)
 const rows=[
  ['In-place occupancy','96%',latest.toFixed(1)+'%',(96-latest).toFixed(1)+' pp to target','Q3 2026 baseline'],
  ['Average annual same-property cash NOI growth','3–5%',noigrowth.toFixed(1)+'%','Quarterly YoY comparator only','Q3 2026 baseline'],
  ['Dispositions','>$500M','Awaiting first report','2027–29 cumulative tracking','No reviewed period total'],
  ['Capital expenditures','>$300M','Awaiting first report','2027–29 cumulative tracking','No reviewed period total'],
  ['Average annual diluted FFO/unit growth','4–8%',pct(ffogrowth),'Quarterly YoY comparator only','Q3 2026 baseline'],
  ['FFO payout ratio','45–50%',payout.toFixed(1)+'%','Quarterly comparator only','Q3 2026 baseline'],
  ['Average net debt / adjusted EBITDA','5–6×',leverage.toFixed(1)+'×','Quarter-end comparator only','Q3 2026 baseline'],
  ['Average annual distribution growth','4–8%',indicatedDistribution.toFixed(2)+' annualized CAD','Growth depends on full-year comparison','December 2026 run rate']
 ]
 return '<div class="execTableWrap"><table class="execTable"><thead><tr><th>Management target</th><th>2027–29</th><th>Reference</th><th>Interpretation</th></tr></thead><tbody>'+rows.map(([title,target,actual,note,basis])=>'<tr><td>'+title+'</td><td><strong>'+target+'</strong></td><td>'+actual+'<small>'+basis+'</small></td><td>'+note+'</td></tr>').join('')+'</tbody></table></div><small>October 7, 2026 Investor Day outlook; not guidance. Reference values precede the target period. '+execSource(execTargetSource,'Issuer targets')+' · '+execSource(sources[0][0],'Q3 financials')+'</small>'
}
function execTrajectory(){
 const start=forwardFfoGuidance,years=[2027,2028,2029,2030],range=years.map((y,i)=>[y,start[0]*1.04**i,((start[0]+start[1])/2)*1.06**i,start[1]*1.08**i])
 const max=range.at(-1)[3],scale=v=>100*v/max
 return '<p>2027 guidance, then 4–8% annual growth from the Investor Day outlook. 2030 extends that range illustratively, beyond management’s target period. No acquisition assumed.</p><div class="execRange">'+range.map(([y,l,m,h])=>'<div class="execRangeRow"><strong>'+y+'</strong><div class="execRangeTrack"><i style="left:'+scale(l)+'%;width:'+(scale(h)-scale(l))+'%"></i><b style="left:'+scale(m)+'%"></b></div><span>$'+l.toFixed(2)+' – $'+h.toFixed(2)+'</span></div>').join('')+'</div><small>CAD annual FFO per diluted unit. Range combines guidance endpoints and growth endpoints; it is not a statistical confidence interval.</small>'+execJump('Detailed FFO bridge through 2035','show(10)')
}
function execScenarioComparison(){
 const ffo=series[3450].slice(-4),affo=series[3453].slice(-4)
 const cashConversion=affo.reduce((total,value)=>total+value,0)/ffo.reduce((total,value)=>total+value,0)
 const rows=Object.entries(cases).map(([name,inputs])=>{
  const path=projection(inputs)
  return {name,inputs,years:[path[3],path[8]]}
 })
 return '<div class="execTableWrap"><table class="execTable"><thead><tr><th scope="col">Scenario</th><th scope="col">2030 FFO / AFFO</th><th scope="col">2035 FFO / AFFO</th></tr></thead><tbody>'+
 rows.map(({name,inputs,years})=>'<tr><th scope="row">'+name+'<small>'+inputs[1]+'% core NOI growth · '+inputs[3]+'% refinancing</small></th>'+
  years.map(({ffo})=>'<td><strong>'+dollars(ffo)+'</strong> / '+dollars(ffo*cashConversion)+'</td>').join('')+'</tr>').join('')+
 '</tbody></table></div><p>Illustrative CAD per diluted unit. AFFO holds the trailing four-quarter AFFO / FFO ratio of '+
 (cashConversion*100).toFixed(1)+'% constant. Redevelopment spending, leasing costs and tenant capital could change cash conversion.</p>'+
 '<small>The distribution run rate is C$'+indicatedDistribution.toFixed(2)+'. Monitor realized AFFO and capex alongside the 2027–29 distribution growth outlook. Management guidance anchors 2027 FFO. '+execSource(reports['2026Q3'],'Quarterly history')+'</small>'+
 execJump('Inspect annual drivers and assumptions','show(10)')+execJump('Check current NAV under cap-rate shifts','show(6)')
}
function execValueRows(){
 return shopAssets.filter(a=>!a.exit&&a.id!=='pmz-upper-canada').map(a=>{
  const d=indicators(a),vacancy=execFinite(a.occ)?100-a.occ:null
  // Linear NOI proxy for recovery to 96%; assumes existing productivity/expense mix, not lease economics.
  const upside=execFinite(a.noi)&&a.occ>0&&a.occ<96?a.noi*a.share/100*(96/a.occ-1):null
  const uncovered=execFinite(a.acres)&&execFinite(a.cover)?a.acres*(1-a.cover/100):null
  const opportunity=upside===null?null:upside/(d.capRate/100)
  return {a,d,vacancy,upside,uncovered,opportunity}
 }).sort((a,b)=>(b.upside??-1)-(a.upside??-1))
}
function execBriefItems(){
 const values=execValueRows(),worst=ranked('growth').filter(([a])=>!a.exit).at(-1),leader=oracleRows('review')[0],p=investorStats(execPrice()),yieldRow=execMarket()
 const stories=newsSnapshot().stories
 return [
  ['Strategy','Occupancy needs '+(96-series[3436].at(-1)).toFixed(1)+' pp to reach the 96% outlook','Q3 baseline · target for 2027–29','execSetTab(1)'],
  ['Investments',leader?leader.r.name+' leads reviewed acquisition research':'No reviewed owner leads',leader?'Strategic fit and owner evidence are separate; no bid verified.':'Collect public evidence before ranking.','execSetTab(2)'],
  ['Operations',worst?worst[0].name+' has '+pct(worst[1])+' sales productivity growth':'Property comparison unavailable','Comparable trailing years · August 2026','execSetTab(1)'],
  ['Capital markets',execMoney(p.maturities)+' due in 2027–29',yieldRow?'5-year benchmark '+yieldRow[1].toFixed(2)+'% · '+yieldRow[0]:'Benchmark unavailable','execSetTab(4)'],
  ['Source update',stories[0]?.title||'No recent headline in captured sources',stories[0]?.date||'No recent data','show(15)']
 ]
}
function execBrief(compact=false){
 const content=execBriefItems().map(([kind,title,note,action])=>'<button class="execSignal" onclick="'+action+'"><small>'+execEsc(kind)+'</small><strong>'+execEsc(title)+'</strong><span>'+execEsc(note)+' →</span></button>').join('')
 return '<div class="execBrief '+(compact?'execCompact':'')+'"><div class="row"><h2>Executive intelligence</h2><small>News snapshot '+execDate()+' · financials Q3 2026</small></div><div class="execSignals">'+content+'</div>'+(compact?execJump('Open executive command centre','execSetTab(0)'):'')+'</div>'
}
function execCommand(){
 const p=investorStats(execPrice()),v=execValueRows(),portfolio=shopAssets.filter(a=>!a.exit)
 return execBrief()+ '<div class="execMetrics">'+execPill('FFO/unit YoY',pct(delta(series[3450].at(-1),series[3450][3])))+execPill('2027 P/FFO',p.forwardMultiple.toFixed(1)+'×')+execPill('Tracked malls',portfolio.length)+execPill('External universe',rivals.length)+'</div><small>'+execMarketBasis()+' · tracked malls excludes announced exits; not a confirmed current portfolio count.</small>'+
 execPanel('2030 trajectory',execTrajectory())+execPanel('2030 and 2035 operating scenarios',execScenarioComparison())+execPanel('Management outlook',execTargets())+
 '<div class="execTiles">'+execWorkspaces.slice(1).map((n,i)=>'<button onclick="execSetTab('+(i+1)+')"><strong>'+n+'</strong><span>'+['Operating performance and latent value','Owner research and transaction evidence','Retail footprint and expansion leads','Debt, capital allocation and valuation','Legal, governance and source health'][i]+' →</span></button>').join('')+'</div>'
}
let execPortfolioSort='upside'
function execPortfolioRows(){
 const rows=execValueRows().filter(({a})=>execRegionMatch(execProvince(a),execRegion)).sort((a,b)=>{
  if(execPortfolioSort==='growth')return (a.d.growth??Infinity)-(b.d.growth??Infinity)
  if(execPortfolioSort==='land')return (b.uncovered??-1)-(a.uncovered??-1)
  return (b.upside??-1)-(a.upside??-1)
 })
 const max=Math.max(1,...rows.map(r=>r.upside??0))
 return rows.map(({a,d,upside,uncovered,opportunity,vacancy})=>{
  const priority=execFinite(d.growth)&&d.growth<0&&vacancy>10?'Investigate performance and leasing':upside>0?'Investigate vacancy recovery':execFinite(uncovered)&&uncovered>5?'Review land rights and use':'Monitor'
  return '<button class="execAsset" onclick="openAsset(\''+a.id+'\')"><div><strong>'+execEsc(a.name)+'</strong><small>'+execEsc(a.city)+' · '+priority+'</small><i class="intelBar" style="width:'+100*(upside??0)/max+'%"></i></div><span>'+execMoney(upside)+'<small>NOI proxy · '+execMoney(opportunity)+' value proxy</small></span><span>'+pct(d.growth)+'<small>Sales/ft²</small></span><span>'+ (uncovered===null?'—':uncovered.toFixed(1)+' ac')+'<small>Uncovered at share</small></span></button>'
 }).join('')||'<p>No comparable properties in this region.</p>'
}
function execPortfolio(){
 const v=execValueRows(),known=v.filter(r=>r.upside!==null),sum=known.reduce((s,r)=>s+r.upside,0)
 return '<div class="execMetrics">'+execPill('Modeled recovery opportunities',known.length)+execPill('Annual NOI recovery proxy',execMoney(sum))+execPill('Tracked floor maps',floorMalls.length)+execPill('Verified municipal plan pilots',Object.keys(publicData.properties||{}).length)+'</div>'+
 execPanel('Hidden value engine','<p>Rank existing properties by recovery to 96% in-place occupancy, historical sales trend, or uncovered site area. NOI and value depend on the actual rent, capital costs and execution.</p><div class="execControls"><select aria-label="Portfolio region" onchange="execRegion=this.value;$(\'execPortfolioRows\').innerHTML=execPortfolioRows()">'+options(execRegionOptions,execRegion)+'</select><select aria-label="Opportunity ranking" onchange="execPortfolioSort=this.value;$(\'execPortfolioRows\').innerHTML=execPortfolioRows()">'+options({upside:'NOI recovery proxy',growth:'Weakest sales growth',land:'Uncovered land proxy'},execPortfolioSort)+'</select></div><div id="execPortfolioRows">'+execPortfolioRows()+'</div><small>Q3 assets excluding announced exits and Upper Canada. Gross NOI × ownership × (96/current occupancy − 1); includes modeled NOI where flagged in Asset. Uncovered acres are not developable land. '+execSource(sources[0][0],'Q3 disclosure')+'</small>')+
 execPanel('Development and operations',execJump('Map and competitive geography','show(5)')+execJump('Former Bay milestones','launch(3)')+execJump('Floor plans and suite evidence','show(16)')+execJump('Full asset ranking','inspect(0)')+execJump('Municipal records and operating research','execSetTab(5)'))
}
// Property-specific processes outrank owner context. Headline leads require review.
function sellerEvidence(r){
 if(r.signal<0)return {stage:'Parked after transfer',order:-1}
 if(r.id==='dixie-outlet-mall-mississauga-on')return {stage:'Receiver appointed',order:2}
 if(r.id==='cf-shops-at-don-mills-toronto-on')return {stage:'Marketing reported',order:2}
 return r.record?{stage:'Owner context',order:1}:{stage:'Unreviewed',order:0}
}
function compareMandate(a,b){
 return b.passed-a.passed||b.coverage-a.coverage||a.r.id.localeCompare(b.r.id)
}
function oracleRows(mode=oracleFilter,term=oracleSearch){
 const query=term.toLowerCase().trim()
 return rivals.filter(r=>[r.name,r.record?.[0]||r.owner,r.province].join(' ').toLowerCase().includes(query))
 .filter(r=>mode==='all'||(mode==='shortlist'?r.signal>=0&&!r.format:mode==='review'?r.record&&r.signal>=0&&!r.format:mode==='parked'?r.signal<0:mode==='news'?signals[r.id]?.[2]?.length:r.record))
 .map(r=>{
  const fact=dealFacts[r.id],market=dealMarkets[dealRegions[r.id]],sales=fact?.[1],trade=fact?.[0]
  const fit=[sales==null?null:sales>100,trade==null?null:trade>200000,market?market[2]>market[1]:null,r.format?false:r.area?true:null]
  const coverage=fit.filter(value=>value!==null).length
  const passed=fit.filter(value=>value===true).length
  return {r,sales,coverage,passed,news:signals[r.id]?.[2]||[],seller:sellerEvidence(r)}
 }).sort((a,b)=>b.seller.order-a.seller.order||compareMandate(a,b))
}
function oracleTable(){
 const rows=oracleRows()
 return '<small>'+rows.length+' candidates · property-level evidence, then mandate screens passed and evidence coverage.</small><div class="execTableWrap"><table class="execTable"><thead><tr><th>Candidate / owner context</th><th>Mandate</th><th>Seller evidence</th><th>News leads</th></tr></thead><tbody>'+rows.map(({r,passed,coverage,seller,news,sales})=>'<tr><td><button class="execTextButton" onclick="openRival('+rivals.indexOf(r)+')">'+execEsc(r.name)+'</button><small>'+execEsc(r.record?.[0]||'Ownership unverified')+' · '+(sales?'$'+sales+'M CRU':'CRU unknown')+'</small></td><td>'+passed+'/'+coverage+'<small>'+coverage+'/4 known</small></td><td>'+seller.stage+'</td><td>'+news.length+'<small>'+(!signals[r.id]?'Not monitored':signals[r.id][0]!==signals[r.id][1]?'Refresh failed':'RSS leads')+'</small></td></tr>').join('')+'</tbody></table></div>'+(rows.length?'':'<p>No matches.</p>')
}
function execOwners(){
 const owners=new Map()
 for(const r of rivals){const name=r.record?.[0]||r.owner;if(!name)continue;if(!owners.has(name))owners.set(name,[]);owners.get(name).push(r)}
 return [...owners].sort((a,b)=>b[1].length-a[1].length).slice(0,12).map(([name,rs])=>'<details><summary>'+execEsc(name)+' · '+rs.length+' directory records</summary><small>Owner or manager context, not legal title. Confirm current interests.</small>'+rs.map(r=>line(linkRival(r),r.record?'Reviewed evidence':'Legacy directory')).join('')+'</details>').join('')
}
function oracleEvaluationPanel(){
 const v=evaluateOracle(oracleHistory,undefined,'Evidence tiers v2')
 return '<div class="oracleAudit"><div><small>Top-five event recall</small><strong>'+(v.covered?v.hits+'/'+v.covered:'Not yet measurable')+'</strong><small>Verified announcements with an eligible prior snapshot</small></div><div><small>Recorded announcements</small><strong>'+v.events.length+'</strong><small>'+v.misses+' missed · '+(v.events.length-v.covered)+' not evaluable</small></div></div>'+
 '<p>For each verified acquisition, use the latest frozen ranking 30–90 days before public disclosure. Compare against mandate-only ordering on the same candidate pool.</p>'+
 (v.covered?line('Mandate-only top-five recall',v.baselineHits+'/'+v.covered):'<small>Both ranking methods await eligible outcomes.</small>')+
 (v.events.length?v.events.map(e=>line(execEsc(e.name||e.id)+' · '+execSource(e.source,e.announced),e.snapshot?(e.rank?'Rank '+e.rank:'Outside shortlist')+' · '+e.lead+' days lead':'No eligible snapshot')).join(''):'<p class="oracleEmpty">No verified outcome records have been entered. Keep recording both shortlisted and unlisted acquisitions.</p>')+
 '<small>Event recall is conditional on recorded outcomes; it does not measure precision or calibration. Unannounced candidates are not scored as failures.</small>'
}
function execInvestments(){
 const checked=rivals.filter(r=>signals[r.id]?.[1]).length,reviewed=rivals.filter(r=>r.record).length
 return '<div class="execMetrics">'+execPill('External universe',rivals.length)+execPill('Successful news checks',checked)+execPill('Reviewed owner leads / events',reviewed)+execPill('Verified bids','None in review')+'</div>'+
 execPanel('Acquisition oracle','<p>Separable owner evidence and strategic fit. Mandate screen: sales &gt; $100M, trade area &gt; 200,000, regional population growth and enclosed-format proxy. Missing information never passes.</p><div class="execControls"><select aria-label="Oracle filter" onchange="oracleFilter=this.value;$(\'oracleRows\').innerHTML=oracleTable()">'+options({review:'Seller research',shortlist:'Eligible ranking',all:'All centres',news:'News leads',parked:'Acquired / parked',evidence:'Reviewed owner evidence'},oracleFilter)+'</select><input type="search" aria-label="Search acquisition oracle" placeholder="Mall or owner" value="'+execEsc(oracleSearch)+'" oninput="oracleSearch=this.value;$(\'oracleRows\').innerHTML=oracleTable()"></div><div id="oracleRows">'+oracleTable()+'</div>'+execJump('Full underwriting and dossier','launch(0)'))+
 execPanel('Institutional owner map',execOwners())+
 execPanel('Transaction benchmarks',dealBench.map(([n,area,,sales])=>line(n+' · '+fmt(area)+' ft²','$'+sales+'M annual CRU')).join('')+'<small>Historical acquisition CRU benchmarks, not purchase prices. '+execSource(mandateURL,'Investment criteria')+'</small>'+execJump('Transaction underwriting','inspect(3)'))+
 execPanel('Prediction record',oracleEvaluationPanel()+ '<details><summary>Frozen research rankings</summary><p>December 31, 2026 legacy baseline: '+baselinePicks.map(execEsc).join(' · ')+'.</p>'+oracleHistory.snapshots.slice(-8).reverse().map(s=>'<details><summary>'+execEsc(s.date)+' · '+s.rows.length+' candidates · '+execEsc(s.model)+'</summary>'+s.rows.slice(0,10).map((r,i)=>line((i+1)+'. '+execEsc(r.name),r.fit==null?'Legacy order':r.fit+'/'+r.coverage+' mandate · '+execEsc(String(r.seller)))).join('')+'</details>').join('')+'</details>')
}
const genomeExternalMap=new Map()
for(const r of rivals)for(const key of r.brands){if(!genomeExternalMap.has(key))genomeExternalMap.set(key,[]);genomeExternalMap.get(key).push(r)}
function genomeRows(){
 const term=brandKey(genomeSearch),out=census.filter(g=>!term||matchesBrand(g,term))
 return out.slice(0,40).map(g=>'<button class="execAsset genomeRow" onclick="genomeKey=\''+g.key+'\';$(\'genomeDetail\').innerHTML=genomeDetail()"><div><strong>'+execEsc(g.name)+'</strong><small>Reviewed directory footprint</small></div><span>'+[...g.sites.keys()].filter(a=>execRegionMatch(execProvince(a),genomeRegion)).length+'<small>PMZ malls</small></span><span>'+ (genomeExternalMap.get(g.key)||[]).filter(r=>execRegionMatch(r.province,genomeRegion)).length+'<small>External centres</small></span></button>').join('')||'<p>No matching reviewed brands.</p>'
}
function genomeDetail(){
 const g=census.find(g=>g.key===genomeKey)||census[0],hits=[...g.sites.keys()].filter(a=>execRegionMatch(execProvince(a),genomeRegion)),ext=(genomeExternalMap.get(g.key)||[]).filter(r=>execRegionMatch(r.province,genomeRegion))
 const matched=[...g.sites.keys()],gaps=shopAssets.filter(a=>!a.exit&&!g.sites.has(a)&&execRegionMatch(execProvince(a),genomeRegion)).map(a=>[a,closestTenantMix(matched,b=>similarity(a,b))?.[1]]).filter(x=>execFinite(x[1])).sort((a,b)=>b[1]-a[1])
 const regional=Object.entries(execRegionOptions).filter(([k])=>k!=='all').map(([k,n])=>line(n,[...g.sites.keys()].filter(a=>execRegionMatch(execProvince(a),k)).length+' PMZ / '+(genomeExternalMap.get(g.key)||[]).filter(r=>execRegionMatch(r.province,k)).length+' external')).join('')
 return '<h2>'+execEsc(g.name)+'</h2><div class="execMetrics">'+execPill('PMZ directory hits',hits.length)+execPill('External hits',ext.length)+execPill('Possible gaps',gaps.length)+'</div>'+regional+
 '<h3>Potential leasing gaps</h3>'+gaps.slice(0,8).map(([a,s])=>line(assetButton(a),Math.round(s*100)+'% comparable mix')).join('')+
 '<details><summary>Matched PMZ locations</summary>'+hits.map(a=>line(assetButton(a),a.city)).join('')+'</details><details><summary>External locations</summary>'+ext.map(r=>line(linkRival(r),r.province)).join('')+'</details>'+
 '<p>'+execSource('https://www.google.com/search?q='+encodeURIComponent(g.name+' Canada retail new stores closures expansion'),'Research recent expansion and closures')+' · '+execSource('https://ised-isde.canada.ca/site/office-superintendent-bankruptcy/en/ccaa-records-2021-to-present','CCAA register')+'</p>'+execJump('Tenant stress analysis','focusBrand=genomeKey;inspect(1)')+'<small>Directories are samples, not full national store counts. Financial health, parent legal identity, unit availability, rent and expansion plans require separate evidence.</small>'
}
function execLeasing(){
 return execPanel('Retailer genome','<p>Search '+fmt(census.length)+' normalized brands and compare their footprint across reviewed PMZ and external directories. Geographic filters apply to both populations.</p><div class="execControls"><input type="search" aria-label="Search retailer genome" value="'+execEsc(genomeSearch)+'" placeholder="Brand name" oninput="genomeSearch=this.value;$(\'genomeRows\').innerHTML=genomeRows()"><select aria-label="Retailer geography" onchange="genomeRegion=this.value;$(\'genomeRows\').innerHTML=genomeRows();$(\'genomeDetail\').innerHTML=genomeDetail()">'+options(execRegionOptions,genomeRegion)+'</select></div><div class="execGenome"><div id="genomeRows">'+genomeRows()+'</div><div id="genomeDetail">'+genomeDetail()+'</div></div>')+
 execPanel('Leasing workbench',execJump('Mall-specific tenant opportunities','launch(1)')+execJump('National brand directory','goBrands()')+execJump('Compare competitive radius','launch(2)')+execJump('Anchor leasing and timing','launch(3)'))+
 execPanel('Anchor vacancy watch',materialEvidence(materialEvents.events.find(event=>event.id==='former-bay-releasing-q3'))+execJump('Compare signed, conditional and negotiating space','launch(3)')+execJump('Federal CCAA records',"watch('CCAA')"))+
 execPanel('Retailer distress leads',execWatch('retail',retailerDistressLead))+
 execPanel('Retailer expansion and updates',execWatch('retail',title=>!retailerDistressLead(title)))
}
function execCapital(){
 const p=investorStats(execPrice()),yieldRow=execMarket(),yield5=yieldRow?.[1],mid=(forwardFfoGuidance[0]+forwardFfoGuidance[1])/2
 const cap=rate, implied=100*mid/execPrice()
 const credit=yield5===undefined?null:yield5+1.6
 const totalNet=base.units*execPrice(),discount=100*(execPrice()/p.nav-1)
 return '<div class="execMetrics">'+execPill('Market equity proxy',execMoney(totalNet))+execPill('Price vs reported NAV',pct(discount))+execPill('FFO yield',implied.toFixed(2)+'%')+execPill('Debt refinancing proxy',credit===null?'Unavailable':credit.toFixed(2)+'%')+'</div><small>'+execMarketBasis()+' · market equity uses Q3 fully diluted/exchangeable-inclusive proxy count, not quoted market cap.</small>'+
 execPanel('Capital allocation comparison','<p>Comparable first-year proxies per $100M. They measure different economics: repurchase FFO yield, debt interest avoided and unlevered property NOI. Costs, tax, funding, growth and risk differ; no automatic buy/sell advice.</p>'+[['Repurchase units',implied],['Repay or avoid refinancing debt',credit],['Acquire assets at NAV desk cap',cap]].map(([n,r])=>line(n,r===null?'Unavailable':execMoney(r)+' / year')).join('')+'<small>Refinancing proxy = '+(yield5==null?'unavailable':yield5.toFixed(2)+'% five-year Government of Canada yield + 160 bp illustrative spread')+'. Redevelopment returns not disclosed; use project-specific costs and rent before ranking.</small>'+execJump('Set shared price on Company','show(0)')+execJump('NAV model','show(6)')+execJump('Acquisition financing','inspect(3)'))+
 refinancingLadder()+
 execPanel('Reporting and outlook',execTargets()+execJump('19-quarter source-linked history','show(9)')+execJump('Comparable REIT metrics','inspect(4)')+execJump('Annual forecast and debt sensitivity','show(10)'))
}
function retailerDistressLead(title){
 return /\b(?:bankrupt\w*|insolven\w*|receivership|liquidat\w*|CCAA|creditor protection|lease disclaim\w*|store closures?|faillite|fermeture de magasins)\b/i.test(title)
}
function execWatch(category,include=()=>true){
 const groups=Object.entries(executiveSignals.feeds||{}).filter(([,v])=>v.category===category)
 const hits=groups.flatMap(([,v])=>(v.items||[]).filter(x=>include(x[2])).map(x=>({name:v.name,x}))).sort((a,b)=>b.x[0].localeCompare(a.x[0]))
 const seen=new Set(),unique=hits.filter(({x})=>!seen.has(brandKey(x[2]))&&seen.add(brandKey(x[2])))
 const successful=groups.filter(([,v])=>v.ok).length,failed=groups.filter(([,v])=>v.checked!==v.ok).length
 return '<p>'+successful+' successful sources · '+failed+' failed most recent check · '+unique.length+' captured headline leads. '+(successful?'':'First successful scheduled collection pending.')+'</p>'+unique.slice(0,20).map(({name,x})=>'<div class="execNews"><small>'+execEsc(x[0]+' · '+name+' · first seen '+x[1])+'</small>'+execSource(newsUrl(x[3],x[3].startsWith('https://investors.primarisreit.com/')),x[2])+'</div>').join('')+'<small>Public headlines are leads. Confirm the legal entity, Canadian locations and actual lease status with the court record, operator or issuer.</small>'
}
const execResearchSources=[
 ['Legal / regulation','https://www.canlii.org/en/','Canadian legal decisions'],['Legal / regulation','https://ised-isde.canada.ca/site/office-superintendent-bankruptcy/en/ccaa-records-2021-to-present','Federal CCAA records'],
 ['Governance','https://www.sedarplus.ca/','SEDAR+ filings'],['Investor sentiment','https://investors.primarisreit.com/English/stock-info/analyst-coverage/default.aspx','Issuer analyst coverage'],
 ['People / compensation','https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1410022301','Employment and payroll context'],
 ['Operations / costs','https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1810000501','Consumer price index'],
 ['Construction costs','https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1810027601','Building construction price index'],
 ['Property records','https://open.canada.ca/data/en/dataset','Open government data catalogue'],
 ['Sustainability','https://investors.primarisreit.com/English/overview/default.aspx','Issuer sustainability and reports']]
function execMunicipalRows(){
 return shopAssets.map(a=>'<div class="line"><div>'+execEsc(a.name)+'<small>'+execEsc(a.city)+' · '+(a.id==='pmz-dufferin-mall'?'Permit feed connected':'Municipal source research required')+'</small></div>'+execSource('https://www.google.com/search?q='+encodeURIComponent(a.city+' '+a.name+' development application zoning property tax permits'),'Find public municipal records')+'</div>').join('')
}
function execResearch(){
 const checked=Object.values(executiveSignals.feeds||{}).filter(v=>v.ok).length
 return execPanel('Evidence and source coverage','<div class="execMetrics">'+execPill('Directory coverage',shopAssets.length)+' '+execPill('Executive signal checks',checked)+execPill('Financial quarters',quarters.length)+'</div>'+execJump('Health and last successful imports','show(11)')+execJump('Source register','show(3)')+execJump('Issuer filings and restructurings','show(7)')+execJump('People and governance','person(-1)'))+
 execPanel('Mall and operational signals',execWatch('property'))+
 execPanel('Owner and capital recycling signals',execWatch('owner'))+
 execPanel('Legal, regulatory and issuer signals',execWatch('corporate')+execJump('CCAA and legal-name screen','watch(\'CCAA\')'))+
 execPanel('Municipal research coverage','<p>Public lookup shortcuts for every tracked mall. Only Dufferin has a verified automated permit feed; paths are discovery aids, not confirmations of permits, title or zoning rights.</p><details><summary>All mall municipal searches</summary>'+execMunicipalRows()+'</details>')+
 execPanel('Source library',execResearchSources.map(([label,url,name])=>line(label,execSource(url,name))).join(''))+
 execPanel('Leadership coverage',execRoles.map(([name,,focus])=>line('<button class="execTextButton" onclick="person('+people.findIndex(p=>p[0]===name)+')">'+execEsc(name)+'</button>',execEsc(focus))).join('')+'<small>'+execSource(execRosterSource,'Q3 2026 management roster')+'</small>')
}
function executivePage(){
 return '<div class="execHeader"><div><em>Public-source intelligence · '+execDate()+'</em><h1>'+execWorkspaces[execTab]+'</h1></div>'+execRoleSelector()+'</div><div class="execTabs" role="group" aria-label="Executive workspaces">'+execWorkspaces.map((n,i)=>'<button aria-pressed="'+(i===execTab)+'" onclick="execSetTab('+i+')">'+n+'</button>').join('')+'</div>'+[execCommand,execPortfolio,execInvestments,execLeasing,execCapital,execResearch][execTab]()+ '<footer class="execFooter">Public research only · dated facts and estimates are separate · confidential property and company data excluded.</footer>'
}
