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
 <div class="plot">${values.map((v,i)=>`<button aria-label="${periods[i]} ${display(trend,v)}" onclick="flash(${i})"><span style="height:${Math.abs(pos(v)-pos(0))}%;bottom:${pos(Math.min(v,0))}%;background:${v<0?'#ac5634':i===7?'#06765f':'#8ac4af'}"></span><small>${periods[i].replace(' ','<br>')}</small></button>`).join('')}</div>
 <div id="readout">${reading(7)}</div><details><summary>All quarterly values</summary>${values.map((v,i)=>line(periods[i],display(trend,v))).reverse().join('')}</details>`
}
function reading(i){return line(periods[i]+' · '+metrics[trend][0],display(trend,series[trend][i]))}
function flash(i){$('readout').innerHTML=reading(i)}
function company(){
 return `<div class="row"><h1>Primaris REIT</h1><button onclick="show(1)">Explore properties →</button></div>
 <p>Canadian retail real estate · TSX PMZ.UN · Financials through September 30, 2026</p>
 <div class="stats">${card('Investment property','$5.24B','29 assets at quarter-end')+card('NAV per unit','$21.52','Q3 close $22.20')+card('Diluted FFO','$0.468','+5.6% year over year')+card('In-place occupancy','87.7%','90.9% committed')}</div>
 <div class="grid"><section id="chart">${historyPanel()}</section>
 <section class="dark"><small>LEASING　/　Q3 2026</small><b>3.2 percentage points</b>Committed occupancy exceeded in-place occupancy. Lease commitments can precede rent collection.
 ${line('Same-property cash NOI growth','+3.1%')+line('Renewal rent spread','+12.7%')+line('CRU deals','130 · 274k ft²')+line('Operating cost recovery','81.5%')}
 <small>Former HBC space · 728k ft² under long-term leases. The broader 882k ft² figure includes advanced negotiations.</small></section></div>
 <div class="grid"><section><h2>Capital structure</h2>${line('Debt principal','$2.165B')+line('Liquidity','$873.2M')+line('Unencumbered assets','$4.9B')+line('Average net debt / adjusted EBITDA','5.7×')+line('Weighted rate · term','5.10% · 3.3 yrs')}
 <details><summary>Scheduled principal repayments</summary>${['2026 remaining','2027','2028','2029','2030','Later'].map((y,i)=>line(y,'$'+[0.967,346.756,282.587,300,550,685][i]+'M')).join('')}</details></section>
 <section><h2>Unit price scenario</h2><label>Enter a price in CAD <input type="number" id="quote" min="0.01" step=".01" value="22.20" oninput="$('model').innerHTML=model(+this.value)"></label><div id="model">${model(22.2)}</div><small>Starts at the Q3 close. December distribution of $0.0775 per unit is payable January 15, 2027. Annualized rate $0.93.</small></section></div>
 <section><h2>Management guidance</h2><small>FY 2026 → FY 2027 · Q3 outlook, subject to change</small>${line('Diluted FFO / unit','$1.83–1.88 → $1.93–1.99')+line('Cash NOI','$397–402M → $427–433M')+line('Same-property growth','1–3% → 3–5%')+line('Occupancy','86–88% → 88–90%')}
 <p>2027 assumes the Cataraqui sale and no other acquisitions or dispositions.</p></section>
 <div class="grid"><section><h2>Portfolio changes</h2>${assets.filter(a=>events[a.id]).map(a=>`<button class="line" onclick="openAsset('${a.id}')"><div>${a.name}<small>${events[a.id]}</small></div>›</button>`).join('')}</section>
 <section><h2>Leadership at Q3</h2>${line('Chief executive','Alex Avery')+line('President & COO','Patrick Sullivan')+line('Chief financial officer','Rags Davloor')}<p>Non-GAAP metrics follow issuer definitions. See MD&A §§7–11 for detail.</p><button onclick="show(3)">Source register ↗</button></section></div>`
}
function model(v){
 if(!Number.isFinite(v)||v<=0)return 'Enter a positive price.'
 return line('Premium / discount to Q3 NAV',diff(v,21.52))+line('Annualized yield',(.93/v*100).toFixed(2)+'%')+line('Price / 2027 FFO midpoint',(v/1.96).toFixed(2)+'×')
}
