function materialTimeline(ledger=materialEvents,issuerFeed=feeds.Primaris,now=new Date()){
 const date=now.toISOString().slice(0,10)
 const oldest=new Date(now.getTime()-90*864e5).toISOString().slice(0,10)
 const reviewed=ledger.events.filter(event=>event.published<=date)
 const covered=new Set(reviewed.flatMap(event=>event.sources.map(([,url])=>url)))
 const pending=newsSnapshot(issuerFeed,{},[]).stories.filter(story=>
  story.date>=oldest&&story.date<=date&&!covered.has(story.url)&&
  (['deals','capital','development','earnings'].includes(story.topic)||/sustainability|investor day/i.test(story.title))
 ).map(story=>({
  id:story.url,published:story.date,category:'Issuer release',status:'Review pending',
  headline:story.title,sources:[['Read release',story.url]]
 }))
 const events=[...reviewed.filter(event=>event.published>=oldest||event.watchDate),...pending]
  .sort((a,b)=>b.published.localeCompare(a.published))
 return {events,checked:issuerFeed?.[0],lastSuccess:issuerFeed?.[1]}
}

function materialEvidence(event,className=''){
 const esc=cleanHTML
 return `<article class="materialItem${className?' '+className:''}"><div class="materialMeta"><time datetime="${esc(event.published)}">${esc(event.published)}</time>
 <span>${esc(event.category)}</span><span class="materialStatus">${esc(event.status)}</span>
 ${event.watchDate?`<span>Issuer expected by <time datetime="${esc(event.watchDate)}">${esc(event.watchDate)}</time></span>`: ''}</div>
 <h3>${esc(event.headline)}</h3>${event.detail?`<p>${esc(event.detail)}</p>`:''}
 <div class="materialSources">${event.sources.map(([label,url])=>publicLink(url,label)).join('')}</div></article>`
}

function materialBrief(){
 const {events,checked,lastSuccess}=materialTimeline()
 const upcoming=events.filter(event=>event.watchDate)
 const recent=events.filter(event=>!event.watchDate).slice(0,3)
 const [lead,...updates]=recent
 const [watch]=upcoming.sort((a,b)=>a.watchDate.localeCompare(b.watchDate))
 const freshness=!lastSuccess?'No successful collection':checked!==lastSuccess?'Refresh failed · last success '+lastSuccess:
  (Date.now()-Date.parse(lastSuccess)>7*864e5?'Stale · last success ':'Last success ')+lastSuccess
 return `<section class="materialDesk" aria-labelledby="materialHeading">
 <div class="materialHeader"><div><h2 id="materialHeading">Material developments</h2>
 <small>Issuer feed · ${cleanHTML(freshness)} · evidence reviewed ${cleanHTML(materialEvents.reviewed)}</small></div>
 <button type="button" class="jump" onclick="openMaterialTimeline()">Full timeline →</button></div>
 <div class="materialGrid">
 ${lead?materialEvidence(lead,'materialLead'):''}
 ${watch?materialEvidence(watch,'materialWatch'):''}
 ${!lead&&!watch?'<p>No recent material events in the saved sources.</p>':''}
 </div>
 ${updates.length?`<details class="materialMore"><summary>More reviewed developments</summary><div class="materialGrid">${updates.map(event=>materialEvidence(event)).join('')}</div></details>`:''}</section>`
}

function propertyMaterial(id){
 const events=materialEvents.events.filter(event=>event.property===id)
 return events.length?`<section class="materialDesk"><h2>Transaction evidence</h2>${events.map(materialEvidence).join('')}</section>`:''
}
