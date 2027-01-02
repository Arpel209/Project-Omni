// The collector writes only authorized, validated public snapshots. Offline fallback remains available.
const marketSymbols=['PMZ.UN','REI.UN','CHP.UN','SRU.UN','FCR.UN']
const marketNames={'PMZ.UN':'Primaris','REI.UN':'RioCan','CHP.UN':'Choice Properties','SRU.UN':'SmartCentres','FCR.UN':'First Capital'}
const marketLink=(url,label,hosts=['money.tmx.com'])=>{
 try{
  const u=new URL(url)
  if(u.protocol!=='https:'||!hosts.includes(u.hostname)||u.username||u.password)return ''
  return sourceLink(u.href,label)
 }catch{return ''}
}
const marketStamp=s=>typeof s==='string'&&Number.isFinite(Date.parse(s))?s.slice(0,10):'Unavailable'
const marketChange=v=>Number.isFinite(v)?(v>0?'+':'')+v.toFixed(2)+'%':'—'
const marketStatus=()=>{
 if(!marketFeed.quotesObserved)return 'Awaiting authorized market feed'
 const age=(Date.now()-Date.parse(marketFeed.quotesObserved))/864e5
 return (age>4?'Stale snapshot · ':'Retrieved · ')+marketStamp(marketFeed.quotesObserved)
}
function marketPeerWidgets(details){
 const container=details.querySelector('.market-peer-widgets')
 if(!container)return
 if(!details.open){container.replaceChildren();return}
 if(!/^https?:$/.test(window.location?.protocol||'')||window.navigator?.onLine===false)return
 // Use the same isolated provider widget as the Company quote. No credentials
 // or market data requests pass through Omni, and no quotes are stored.
 for(const symbol of marketSymbols.slice(1)){
  const frame=document.createElement('iframe')
  frame.title=marketNames[symbol]+' delayed TSX quote'
  frame.setAttribute('sandbox','allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox')
  frame.referrerPolicy='no-referrer'
  frame.width='304';frame.height='126';frame.style.maxWidth='100%'
  const config={symbol:'TSX:'+symbol,width:'100%',colorTheme:activeTheme==='dark'?'dark':'light',isTransparent:true,locale:'en',utm_medium:'widget',utm_campaign:'single-quote'}
  frame.src=companyQuoteOrigin+'/embed-widget/single-quote/?locale=en#'+encodeURIComponent(JSON.stringify(config))
  container.append(frame)
 }
}
function marketPeers(){
 const rows=marketFeed.quotes.filter(q=>marketSymbols.includes(q.symbol)&&Number.isFinite(q.price)&&q.price>0)
 return '<section><h2>REIT market monitor</h2><p>'+marketStatus()+' · TMX Money via Firecrawl Alexandria. Quotes may be delayed; retrieval date is not a trade timestamp.</p>'+
 (rows.length?rows.map(q=>line(marketLink(q.url,marketNames[q.symbol]),'CAD $'+q.price.toFixed(2)+' · '+marketChange(q.change_percent)+'<br><small>Volume '+fmt(q.volume)+'</small>')).join(''):
 marketSymbols.map(s=>line(marketLink('https://money.tmx.com/en/quote/'+s,marketNames[s]),'Source ↗')).join('')+
 '<p>Published peer observations require an authorized feed. Use the linked quotes in the meantime.</p>')+
 (marketFeed.history.length?marketHistoryChart():'')+
 (/^https?:$/.test(window.location?.protocol||'')?'<details ontoggle="marketPeerWidgets(this)"><summary>Load delayed peer quote widgets</summary><div class="market-peer-widgets"></div><small>TradingView widgets load on demand; quotes are not used as model inputs.</small></details>':'')+
 '<small>Quote changes and adjusted chart returns use different bases. No market trade or acquisition is inferred automatically.</small></section>'
}
function marketHistoryChart(){
 const rows=marketFeed.history.filter(r=>Number.isFinite(r.close)&&r.close>0&&typeof r.date==='string')
 if(!rows.length)return ''
 const min=Math.min(...rows.map(r=>r.close)),max=Math.max(...rows.map(r=>r.close)),span=max-min||1
 const points=rows.map((r,i)=>[10+i*280/Math.max(1,rows.length-1),78-(r.close-min)*64/span].join(',')).join(' ')
 const last=rows.at(-1),first=rows[0]
 return '<h3>PMZ.UN adjusted closing history</h3><svg width="100%" height="100" viewBox="0 0 300 90" role="img" aria-label="Adjusted PMZ closing prices"><polyline points="'+points+'" fill="none" stroke="currentColor" stroke-width="2"/></svg>'+
 line(cleanHTML(first.date)+' – '+cleanHTML(last.date),'CAD $'+last.close.toFixed(2))+
 '<small>Adjusted historical prices, not intraday quotes. Latest source retrieval '+marketStamp(marketFeed.historyObserved)+'.</small>'
}
function marketFilings(){
 return '<section><h2>Regulatory filing feed</h2><p>'+marketStamp(marketFeed.filingsObserved)+' · TMX / SEDAR+ index. Filing discovery is separate from reviewed financial extraction.</p>'+
 (marketFeed.filings.length?marketFeed.filings.map(f=>line(marketLink(f.url,f.category,['app.quotemedia.com']),cleanHTML(f.date))).join(''):'<p>Awaiting authorized filing data. '+marketLink('https://money.tmx.com/en/quote/PMZ.UN/financials-filings','Browse filings at TMX')+'</p>')+'</section>'
}
function marketNews(){
 return '<section><h2>Market announcement feed</h2><p>'+marketStamp(marketFeed.newsObserved)+' · TMX Money. Headlines may duplicate the issuer feed.</p>'+
 (marketFeed.news.length?marketFeed.news.map(n=>line(marketLink(n.url,n.headline),cleanHTML(n.date))).join(''):'<p>Awaiting authorized announcement data. '+marketLink('https://money.tmx.com/en/quote/PMZ.UN/news','Browse TMX announcements')+'</p>')+'</section>'
}
