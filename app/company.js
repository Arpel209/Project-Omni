// MD&A section 11. Keep source rows in their original units.
const metrics={
 3450:['Diluted FFO / unit','$'],3453:['Diluted AFFO / unit','$'],3459:['NAV / unit','$'],
 3460:['Quarter-end unit price','$'],3440:['Rental revenue','M'],3441:['Cash NOI','M'],3442:['Net income','M'],
 3449:['Funds from operations','M'],3452:['Adjusted FFO','M'],3446:['Distribution / unit','$'],
 3451:['FFO payout','%'],3436:['In-place occupancy','%'],3437:['Committed occupancy','%'],
 3454:['Debt / assets','%'],3455:['Net debt / EBITDA','×'],3457:['Debt term',' yrs'],3458:['Interest rate','%'],
 3438:['Total assets','m'],3439:['Liabilities','m'],3434:['Property count','']
}
const periods=['Q4 24','Q1 25','Q2 25','Q3 25','Q4 25','Q1 26','Q2 26','Q3 26']
let trend=3450,trendPoint=7
function display(k,v){
 const unit=metrics[k][1]
 if(unit==='M')return '$'+(v/1000).toFixed(2)+'M'
 if(unit==='m')return '$'+fmt(v)+'M'
 if(unit==='$')return '$'+v.toFixed([3459,3460].includes(+k)?2:3)
 return v+unit
}
function historyPanel(){
 const values=series[trend], max=Math.max(...values),min=Math.min(0,...values)
 const pos=v=>100*(v-min)/(max-min)
 return `<div class="row"><h2>Eight quarters</h2><select aria-label="Choose financial metric" onchange="trend=+this.value;trendPoint=7;$('chart').innerHTML=historyPanel()">${Object.keys(metrics).map(k=>`<option value="${k}" ${+k===trend?'selected':''}>${metrics[k][0]}</option>`).join('')}</select></div>
 <div class="plot">${values.map((v,i)=>`<button aria-label="${periods[i]} ${display(trend,v)}" onclick="flash(${i})"><span style="height:${Math.abs(pos(v)-pos(0))}%;bottom:${pos(Math.min(v,0))}%;background:${v<0?'var(--down)':i===7?'var(--signal)':'var(--ink)'}"></span><small>${periods[i].replace(' ','<br>')}</small></button>`).join('')}</div>
 <div id="readout">${reading(trendPoint)}</div><button class="jump" onclick="openFilingTrend(trend,quarters.length-series[trend].length+trendPoint)">Explore all quarters →</button><details><summary>All quarterly values</summary>${values.map((v,i)=>line(periods[i],display(trend,v))).reverse().join('')}</details>`
}
function reading(i){return line(periods[i]+' · '+metrics[trend][0],display(trend,series[trend][i]))}
function flash(i){trendPoint=i;$('readout').innerHTML=reading(i)}
function operatingReadout(){
 const growth=k=>delta(series[k][7],series[k][3])
 const occupied=series[3436],signed=series[3437]
 const gap=i=>signed[i]-occupied[i]
 const ffo=series[3450],ytd=ffo.slice(5).reduce((a,b)=>a+b,0)
 return {total:growth(3449),unit:growth(3450),units:delta(141512,128224),gap:gap(7),prior:gap(6),low:1.83-ytd,high:1.88-ytd,ytd}
}
function occupancyPlot(){
 const x=i=>14+40*i,y=v=>12+(97-v)*9
 const points=key=>series[key].map((v,i)=>x(i)+','+y(v))
 return `<svg viewBox="0 0 350 155" role="img" aria-label="Committed and in-place occupancy over eight quarters">
 ${[86,90,94].map(t=>`<path d="M14 ${y(t)}H298" stroke="var(--rule)"/><text x="310" y="${y(t)+4}">${t}%</text>`).join('')}
 <polygon points="${points(3437).concat(points(3436).reverse()).join(' ')}" fill="var(--chart-band)"/>
 ${[3437,3436].map((k,i)=>`<polyline fill="none" stroke="${i?'var(--ink)':'var(--accent-text)'}" stroke-width="2.8" points="${points(k).join(' ')}"/><circle cx="294" cy="${y(series[k][7])}" r="4" fill="${i?'var(--ink)':'var(--accent-text)'}"/>`).join('')}
 <text x="14" y="145">Q4 24</text><text x="153" y="145">Q4 25</text><text x="262" y="145">Q3 26</text></svg>`
}
function readMetric(k){
 trend=k
 trendPoint=7
 $('chart').innerHTML=historyPanel()
 $('chart').scrollIntoView({block:'start'})
}
const reviewedCompanyClose={
 price:24.28,
 date:'2026-12-31',
 label:'Dec 31, 2026',
 source:'https://stockanalysis.com/quote/tsx/PMZ.UN/history/'
}
function chooseCompanyClose(feed=marketFeed, fallback=reviewedCompanyClose){
 const bar=feed.history?.at(-1),quote=feed.quotes?.find(q=>q.symbol==='PMZ.UN')
 // The quote has a retrieval timestamp, not a trade date. Use a dated history bar
 // only when the latest quote corroborates its closing price.
 if(!bar||!quote||!Number.isFinite(bar.close)||bar.close<=0||!Number.isFinite(quote.price)||Math.abs(bar.close-quote.price)>.005||!/^\d{4}-\d{2}-\d{2}$/.test(bar.date)||bar.date<fallback.date)return fallback
 try{
  const u=new URL(quote.url)
  if(u.protocol!=='https:'||u.hostname!=='money.tmx.com'||u.username||u.password)return fallback
  return {price:bar.close,date:bar.date,label:new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'}).format(new Date(bar.date+'T12:00:00Z')),source:u.href}
 }catch{return fallback}
}
const savedCompanyClose=chooseCompanyClose()
const companyQuotePage='https://www.tradingview.com/symbols/TSX-PMZ.UN/'
const companyQuoteOrigin='https://www.tradingview-widget.com'

function companyQuote(){
 const online=/^https?:$/.test(window.location?.protocol||'')&&window.navigator?.onLine!==false
 const saved=savedCompanyClose
 const close=`<a class="savedClose" href="${saved.source}" target="_blank" rel="noopener noreferrer">
 <strong>CAD $${saved.price.toFixed(2)}</strong> <small>Saved close · <time datetime="${saved.date}">${saved.label}</time></small></a>`
 if(!online)return close
 const config=encodeURIComponent(JSON.stringify({
  symbol:'TSX:PMZ.UN',width:'100%',colorTheme:activeTheme==='dark'?'dark':'light',
  isTransparent:true,locale:'en',utm_medium:'widget',utm_campaign:'single-quote'
 }))
 return `<iframe title="PMZ.UN delayed TSX quote" referrerpolicy="no-referrer"
 sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
 src="${companyQuoteOrigin}/embed-widget/single-quote/?locale=en#${config}" width="304" height="126"></iframe>
 <div class="quoteSources"><a href="${companyQuotePage}" target="_blank" rel="noopener noreferrer">TradingView · Delayed TSX quote</a>
 ${close}</div>`
}

function refreshCompanyQuote(){
 const quote=$('companyQuote')
 if(quote?.isConnected)quote.innerHTML=companyQuote()
}

window.addEventListener?.('online',refreshCompanyQuote)
window.addEventListener?.('offline',refreshCompanyQuote)

// Annualized from the last reported quarterly distribution and the Q3 release's announced increase.
const distributionIncrease=5.7
const indicatedDistribution=+(series[3446].at(-1)*4*(1+distributionIncrease/100)).toFixed(2)
const forwardFfoGuidance=[1.93,1.99]
const companyMaturities=[['2027',346.756],['2028',282.587],['2029',300],['2030',550]]
let investorPrice=null

function investorStats(price){
 const ffo=series[3450].at(-1),affo=series[3453].at(-1),paid=series[3446].at(-1)
 const nav=series[3459].at(-1)
 const [low,high]=forwardFfoGuidance
 const valid=Number.isFinite(price)&&price>=.01&&price<=100000
 return {
  yield:valid?100*indicatedDistribution/price:null,
  forwardMultiple:valid?price/((low+high)/2):null,
  navPremium:valid?delta(price,nav):null,
  nav,ffo,affo,payout:100*paid/affo,
  maturities:companyMaturities.slice(0,3).reduce((total,[,amount])=>total+amount,0)
 }
}

function investorPriceMetrics(){
 const price=investorPrice??savedCompanyClose.price,d=investorStats(price)
 return `<div class="investorYield">
 <span>Indicated distribution yield</span><b>${d.yield.toFixed(2)}%</b>
 <small>$${indicatedDistribution.toFixed(2)} annualized / $${price.toFixed(2)} per unit</small></div>
 <div class="investorQuoteMetrics">
 <div><span>2027 P/FFO</span><b>${d.forwardMultiple.toFixed(1)}×</b><small>Guidance midpoint</small></div>
 <div><span>Price vs. NAV</span><b>${pct(d.navPremium)}</b><small>$${d.nav.toFixed(2)} NAV / unit · Sep 2026</small></div>
 </div>`
}

function updateInvestorPrice(form){
 const field=form.elements.unitPrice
 if(field.value==='')investorPrice=null
 else if(field.validity.valid&&Number.isFinite(field.valueAsNumber))investorPrice=field.valueAsNumber
 else return
 const shared=investorPrice??savedCompanyClose.price
 pricing[0]=shared;purchase[4]=shared;radarPurchase[4]=shared
 $('investorPriceMetrics').innerHTML=investorPriceMetrics()
 $('investorPriceBasis').textContent=investorPrice===null?'Saved close · '+savedCompanyClose.label:'Based on your entered price'
}
function resetInvestorPrice(form){
 form.elements.unitPrice.value=''
 updateInvestorPrice(form)
}
function investorOverview(){
 const d=investorStats(savedCompanyClose.price)
 return `<section class="investorOverview" aria-label="Investor overview">
 <div class="investorSummary">
 <div class="row investorHeading"><h2>Investor overview</h2><small id="investorPriceBasis">${investorPrice===null?'Saved close · '+savedCompanyClose.label:'Based on your entered price'}</small></div>
 <div id="investorPriceMetrics" class="investorPriceMetrics" aria-live="polite">${investorPriceMetrics()}</div>
 <details class="investorPriceControl"><summary>Recalculate with a newer price</summary>
 <form aria-label="Enter a unit price" onsubmit="updateInvestorPrice(this);return false">
 <label>Unit price (CAD) <input name="unitPrice" type="number" min="0.01" max="100000" step="any" placeholder="${savedCompanyClose.price.toFixed(2)}" value="${investorPrice??''}"></label>
 <button type="submit">Calculate</button> <button type="button" onclick="resetInvestorPrice(this.form)">Use saved close</button>
 </form>
 <small>The quote widget updates separately. Yield annualizes the Q3 distribution with the announced ${distributionIncrease}% increase, rounded to $${indicatedDistribution.toFixed(2)}. ${sourceLink(sources[2][0],'Issuer guidance and distribution update')}</small></details>
 </div>
 <div class="investorFundamentals">
 <button type="button" onclick="readMetric(3453)"><span>Q3 AFFO per unit</span><b>${display(3453,d.affo)}</b><small>${pct(delta(d.affo,series[3453][3]))} year over year · explore history →</small></button>
 <button type="button" onclick="readMetric(3451)"><span>Q3 distribution / AFFO</span><b>${d.payout.toFixed(1)}%</b><small>${series[3451].at(-1).toFixed(1)}% of FFO · explore FFO payout →</small></button>
 <button type="button" onclick="$('companyDebt').scrollIntoView({block:'start'})"><span>Debt due 2027–29</span><b>${moneyM(d.maturities)}</b><small>${series[3455].at(-1).toFixed(1)}× net debt / EBITDA · see maturities →</small></button>
 </div>
 <aside class="investorQuotePanel"><h3>PMZ.UN market quote</h3><div id="companyQuote">${companyQuote()}</div></aside>
 <div class="investorLinks"><button class="jump" onclick="show(9)">Historical price and filings →</button>
 <button class="jump" onclick="inspect(4)">Compare REIT peers →</button>
 ${sourceLink('https://finance.yahoo.com/quote/PMZ-UN.TO/','Yahoo Finance')}
 ${sourceLink(companyQuotePage,'TradingView chart')}
 ${sourceLink('https://money.tmx.com/quote/PMZ.UN','TMX quote')}</div></section>`
}

function company(){
 const d=operatingReadout(),rows=ranked('growth'),best=rows[0],worst=rows.at(-1)
 const latest=feeds.Primaris[2][0],max=Math.max(d.total,d.units,d.unit,1)
 const chartRows=[['Total FFO',d.total,'$56.8M → $66.2M'],['Diluted units',d.units,'128.2M → 141.5M'],['FFO per unit',d.unit,'$0.443 → $0.468']]
 const largest=Math.max(...rows.map(r=>Math.abs(r[1])))
 return `<div class="mast companyMast"><h1>Primaris REIT</h1></div>
 ${execBrief(true)}
 ${investorOverview()}
 ${marketPeers()}
 ${latest?`<button class="newsline" onclick="watch('Primaris')"><small>Latest release · ${cleanHTML(latest[1])}</small><span>${cleanHTML(latest[2])} →</span></button>`:''}
 <div class="edition">
 <section class="leadStory">
 <small>01　/　EARNINGS　　Q3 2026 vs Q3 2025</small>
 <h2>FFO grew ${d.total.toFixed(1)}%.<br>What did each unit gain?</h2>
 <div class="answer">${pct(d.unit)}</div>
 <p>The diluted unit count rose ${d.units.toFixed(1)}%, so each unit captured less of the growth in operating earnings.</p>
 ${chartRows.map(([label,v,n])=>`<div class="growthRow"><div>${label}<small>${n}</small></div><i><i style="width:${100*v/max}%"></i></i><strong>${pct(v)}</strong></div>`).join('')}
 <small>FFO = funds from operations. Units are weighted averages.</small>
 <a href="${reports['2026Q3']}#page=64" target="_blank" rel="noopener">Check the reported figures ↗</a>
 </section>
 <section class="reportSide"><em>02　/　Leasing</em><h2>The occupancy gap narrowed</h2>
 <p>From ${d.prior.toFixed(1)} to ${d.gap.toFixed(1)} percentage points in one quarter. More space was occupied, while the committed share slipped.</p>
 ${occupancyPlot()}
 <div class="keyrow"><button onclick="readMetric(3437)">Committed <b>${series[3437][7]}%</b></button><button onclick="readMetric(3436)">In place <b>${series[3436][7]}%</b></button></div>
 <small>Next check · Does committed space convert to occupied space without further erosion in commitments?</small>
 <button class="jump" onclick="launch(3)">Track former Bay sites →</button></section></div>
 <div class="edition">
 <section><em>03　/　Next earnings test</em><h2>What Q4 needs to deliver</h2>
 <b>${dollars(d.low)} – ${dollars(d.high)}</b>
 <p>Approximate Q4 FFO per unit needed to reach 2026 guidance of $1.83–$1.88. The first three quarters add to ${dollars(d.ytd)}.</p>
 <div class="quarters">${[...series[3450].slice(5),d.low].map((v,i)=>`<div style="height:${v*150}px">Q${i+1}<small>${dollars(v)}</small></div>`).join('')}</div>
 <small>Striped bar shows the lower threshold. Rounded quarterly figures and changing unit counts limit precision.</small>
 <button class="jump" onclick="show(9)">Compare filings →</button></section>
 <section><em>04　/　Portfolio</em><h2>Which malls gained ground?</h2>
 <p>Same-store sales productivity rose at ${rows.filter(r=>r[1]>0).length} of ${rows.length} comparable malls in the year to August 2026. The gap between the strongest and weakest was ${(best[1]-worst[1]).toFixed(1)} points.</p>
 ${rows.slice(0,3).concat(rows.slice(-3)).map(([a,n])=>`<button class="swing" onclick="openAsset('${a.id}')">${a.name}<i><i style="width:${Math.abs(n)*50/largest}%;${n<0?'right:50%;background:var(--down)':'left:50%'}"></i></i><strong>${pct(n)}</strong></button>`).join('')}
 <button class="jump" onclick="scoreBy='growth';inspect(0)">Rank every comparable mall →</button></section></div>
 <div class="edition"><section><em>05　/　Acquisition watch</em><h2>Which owners could sell?</h2><p>Ranked for seller research. Compare annual CRU sales with the $100M hurdle. No verified Primaris bids in this review.</p>
 ${leadSet.slice(0,3).map((r,i)=>`<button class="line" onclick="openRival(${rivals.indexOf(r)})"><div>0${i+1}　${r.name}<small>${r.record[0]}</small><small>${dealSummary(r)}</small></div>→</button>`).join('')}
 <button class="jump" onclick="launch(0)">Open acquisition radar →</button></section>
 <section><em>06　/　Source updates</em><h2>What changed?</h2>
 <button class="jump" onclick="show(15)">Browse recent news →</button>${dailyContext()}${signalInbox()}<button class="jump" onclick="show(11)">Check data freshness →</button></section></div>
 <div class="edition"><section id="chart">${historyPanel()}</section><section id="companyDebt"><em>07　/　Debt maturities · Sep 2026</em><h2>2030 is the largest single year shown</h2>
 ${companyMaturities.map(([year,v])=>`<div class="swing">${year}<i><i style="left:0;width:${v/5.5}%"></i></i><strong>$${v.toFixed(1)}M</strong></div>`).join('')}
 <p>Another $685M falls due after 2030. Remaining 2026 maturities were $0.97M at quarter-end.</p>
 ${line('Debt principal','$2.165B')+line('Liquidity','$873.2M')+line('Net debt / EBITDA','5.7×')+line('Weighted rate · term','5.10% · 3.3 yrs')}</section></div>
 ${peers()}
 ${footprint()}
 <details><summary>Company facts and guidance · Q3 2026</summary>
 ${line('Investment property','$5.24B')+line('NAV per unit','$21.52')+line('Unencumbered assets','$4.9B')+line('Same-property cash NOI growth','+3.1%')+line('Renewal rent spread','+12.7%')+line('CRU deals','130 · 274k ft²')+line('Operating cost recovery','81.5%')}
 <h2>Management guidance</h2><small>FY 2026 → FY 2027</small>
 ${line('Diluted FFO / unit','$1.83–1.88 → $1.93–1.99')+line('Cash NOI','$397–402M → $427–433M')+line('Same-property growth','1–3% → 3–5%')+line('Occupancy','86–88% → 88–90%')}
 <p>2027 assumes the Cataraqui sale and no other acquisitions or dispositions.</p>
 ${assets.filter(a=>events[a.id]).map(a=>`<button class="line" onclick="openAsset('${a.id}')"><div>${a.name}<small>${events[a.id]}</small></div>›</button>`).join('')}
 <button onclick="show(8)">Management directory →</button> <button onclick="show(3)">Source register →</button></details>`
}
// Align closing price and NAV on one dollar scale.
function marketStrip(){
 const prices=early[3460].concat(series[3460]),nav=early[3459].concat(series[3459])
 const low=Math.floor(Math.min(...prices,...nav))-1,high=Math.ceil(Math.max(...prices,...nav))+1
 const x=i=>4+i*13,y=v=>Math.round(66*(high-v)/(high-low))+2
 const path=arr=>arr.map((v,i)=>x(i)+','+y(v)).join(' ')
 const gap=diff(prices.at(-1),nav.at(-1))
 return '<button class="spread" onclick="fromQ=0;toQ=18;show(9)" aria-label="Compare closing price and NAV from Q1 2022 to Q3 2026"><div><small>SEP 2026 CLOSE</small><b>$'+prices.at(-1).toFixed(2)+'</b><small>'+(prices.at(-1)>nav.at(-1)?"+":"")+gap+' vs NAV</small></div><div><svg viewBox="0 0 242 70" aria-hidden="true"><polygon points="'+path(nav)+' '+prices.map((v,i)=>x(i)+','+y(v)).reverse().join(' ')+'" fill="#e2e3df"/><polyline points="'+path(nav)+'" fill="none" stroke="#161c25" stroke-width="2"/><polyline points="'+path(prices)+'" fill="none" stroke="#ed4722" stroke-width="2.5"/><circle cx="238" cy="'+y(prices.at(-1))+'" r="3.5" fill="#ed4722"/></svg><small>2022　<span>PRICE</span> / NAV　2026</small></div></button>'
}
