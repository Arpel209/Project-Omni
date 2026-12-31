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
let trend=3450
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
 return `<div class="row"><h2>Eight quarters</h2><select aria-label="Choose financial metric" onchange="trend=+this.value;$('chart').innerHTML=historyPanel()">${Object.keys(metrics).map(k=>`<option value="${k}" ${+k===trend?'selected':''}>${metrics[k][0]}</option>`).join('')}</select></div>
 <div class="plot">${values.map((v,i)=>`<button aria-label="${periods[i]} ${display(trend,v)}" onclick="flash(${i})"><span style="height:${Math.abs(pos(v)-pos(0))}%;bottom:${pos(Math.min(v,0))}%;background:${v<0?'#ac5634':i===7?'#fa4921':'#202833'}"></span><small>${periods[i].replace(' ','<br>')}</small></button>`).join('')}</div>
 <div id="readout">${reading(7)}</div><details><summary>All quarterly values</summary>${values.map((v,i)=>line(periods[i],display(trend,v))).reverse().join('')}</details>`
}
function reading(i){return line(periods[i]+' · '+metrics[trend][0],display(trend,series[trend][i]))}
function flash(i){$('readout').innerHTML=reading(i)}
function company(){
 return `<div class="mast"><div><h1>Primaris REIT</h1><small>Canadian retail real estate · TSX PMZ.UN</small></div><a class="quoteLink" target="_blank" rel="noopener noreferrer" href="https://money.tmx.com/quote/PMZ.UN">Check price on TMX ↗</a></div>
 ${briefing()}<em>Reported financials　/　30 Sep 2026</em>
 <div class="stats">${card('Investment property','$5.24B','29 assets at quarter-end')+card('NAV per unit','$21.52','At quarter-end')+card('Diluted FFO','$0.468','+5.6% year over year')+card('In-place occupancy','87.7%','90.9% committed')}</div>
 ${footprint()}<div class="grid"><section id="chart">${historyPanel()}</section>
 <section class="dark"><small>LEASING　/　Q3 2026</small><b>3.2 percentage points</b>Committed occupancy exceeded in-place occupancy. Lease commitments can precede rent collection.
 ${line('Same-property cash NOI growth','+3.1%')+line('Renewal rent spread','+12.7%')+line('CRU deals','130 · 274k ft²')+line('Operating cost recovery','81.5%')}
 <small>Former HBC space · 728k ft² under long-term leases. The broader 882k ft² figure includes advanced negotiations.</small></section></div>
 <div class="grid"><section><h2>Capital structure</h2>${line('Debt principal','$2.165B')+line('Liquidity','$873.2M')+line('Unencumbered assets','$4.9B')+line('Average net debt / adjusted EBITDA','5.7×')+line('Weighted rate · term','5.10% · 3.3 yrs')}
 <details><summary>Scheduled principal repayments</summary>${['2026 remaining','2027','2028','2029','2030','Later'].map((y,i)=>line(y,'$'+[0.967,346.756,282.587,300,550,685][i]+'M')).join('')}</details></section>
 <section><h2>Unit price scenario</h2><label>Enter a price in CAD <input type="number" id="quote" min="0.01" step=".01" placeholder="CAD" oninput="$('model').innerHTML=model(+this.value)"></label><div id="model"></div><small>December distribution of $0.0775 per unit is payable January 15, 2027. Annualized rate $0.93.</small></section></div>
 <section><h2>Management guidance</h2><small>FY 2026 → FY 2027 · Q3 outlook, subject to change</small>${line('Diluted FFO / unit','$1.83–1.88 → $1.93–1.99')+line('Cash NOI','$397–402M → $427–433M')+line('Same-property growth','1–3% → 3–5%')+line('Occupancy','86–88% → 88–90%')}
 <p>2027 assumes the Cataraqui sale and no other acquisitions or dispositions.</p></section>
 <div class="grid"><section><h2>Portfolio changes</h2>${assets.filter(a=>events[a.id]).map(a=>`<button class="line" onclick="openAsset('${a.id}')"><div>${a.name}<small>${events[a.id]}</small></div>›</button>`).join('')}</section>
 <section><h2>Management</h2>${personRows("M")}<button onclick="show(8)">All teams and trustees →</button><p>Non-GAAP metrics follow issuer definitions. See MD&A §§7–11 for detail.</p><button onclick="show(3)">Source register ↗</button></section></div>`
}
function model(v){
 if(!Number.isFinite(v)||v<=0)return 'Enter a positive price.'
 return line('Premium / discount to Q3 NAV',diff(v,21.52))+line('Annualized yield',(.93/v*100).toFixed(2)+'%')+line('Price / 2027 FFO midpoint',(v/1.96).toFixed(2)+'×')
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
