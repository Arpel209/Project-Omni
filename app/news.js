const newsFilters={all:'All stories',primaris:'Primaris',deals:'Deals',capital:'Financing',development:'Development'}
const propertyNewsTopics={'Outcome to verify':'deals','Marketing lead':'deals','Capital event':'capital','Site plans':'development'}
const newsPriority={deals:3,capital:2,development:2,earnings:2,other:0}
let newsFilter='all'

function newsDate(value){
 return typeof value==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value)&&Number.isFinite(Date.parse(value))?value:''
}

function newsUrl(value,issuer){
 if(typeof value!=='string')return ''
 try{
  const url=new URL(value)
  const domain=issuer?'investors.primarisreit.com':'news.google.com'
  if(url.protocol!=='https:'||url.host!==domain||url.username||url.password)return ''
  if(!issuer&&!url.pathname.startsWith('/rss/articles/'))return ''
  return url.href
 }catch{return ''}
}

function issuerNewsTopic(title){
 if(/\bacquisition|\bdisposition|closes? on|closing of/i.test(title))return 'deals'
 if(/capital structure|debentures?|refinanc|converted|conversions?|credit facilit/i.test(title))return 'capital'
 if(/results release date|reschedules?|webcast and conference call/i.test(title))return 'other'
 if(/results|earnings|guidance/i.test(title))return 'earnings'
 if(/redevelop|construction|leases?/i.test(title))return 'development'
 return 'other'
}

function newsSnapshot(issuerFeed=feeds.Primaris,propertyFeeds=signals,properties=rivals){
 const stories=[]
 const sources=[newsDate(issuerFeed?.[1]),...Object.values(propertyFeeds).map(feed=>newsDate(feed[1]))]
 const asOf=sources.filter(Boolean).sort().at(-1)||''
 const cutoff=Date.parse(asOf)-90*864e5
 const add=(published,title,link,issuer,subject,topic,label)=>{
  const date=newsDate(published),url=newsUrl(link,issuer)
  if(!asOf||!date||Date.parse(date)<cutoff||date>asOf||!url||typeof title!=='string'||!title.trim())return
  stories.push({date,title,url,issuer,subject,topic,label})
 }
 for(const [link,date,title] of issuerFeed?.[2]||[]){
  if(typeof title!=='string')continue
  const topic=issuerNewsTopic(title)
  add(date,title,link,true,'Primaris REIT',topic,topic==='earnings'?'Earnings · issuer release':'Issuer release')
 }
 for(const {id,name} of properties){
  for(const [date,,label,title,link] of propertyFeeds[id]?.[2]||[]){
   if(Object.hasOwn(propertyNewsTopics,label))add(date,title,link,false,name,propertyNewsTopics[label],label)
  }
 }
 const titles=new Set(),urls=new Set()
 const unique=stories.sort((a,b)=>b.date.localeCompare(a.date)||Number(b.issuer)-Number(a.issuer)).filter(story=>{
  const key=brandKey(story.title)
  if(urls.has(story.url)||titles.has(key))return false
  urls.add(story.url)
  titles.add(key)
  return true
 })
 return {asOf,stories:unique}
}

function newsPage(){
 return `<div class="newsMast"><h1>News</h1><p>Recent Primaris releases and Canadian retail property headlines.</p></div>
 <details class="materialDesk" id="newsTimeline"><summary>Material event timeline</summary>${materialTimeline().events.map(materialEvidence).join('')||'<p>No recent material events in the saved sources.</p>'}</details>
 <div class="chips newsFilters" role="group" aria-label="Filter news">
 ${Object.entries(newsFilters).map(([key,label])=>`<button type="button" aria-pressed="${key===newsFilter}" onclick="filterNews('${key}')">${label}</button>`).join('')}
 </div>
 <small id="newsCoverage" role="status"></small><div id="newsStories"></div>${marketNews()}`
}

function openMaterialTimeline(){
 show(15)
 const timeline=$('newsTimeline')
 timeline.open=true
 timeline.querySelector('summary').focus()
}

function filterNews(topic){
 newsFilter=Object.hasOwn(newsFilters,topic)?topic:'all'
 document.querySelectorAll('.newsFilters button').forEach((button,index)=>{
  button.setAttribute('aria-pressed',String(Object.keys(newsFilters)[index]===newsFilter))
 })
 renderNews()
}

function storyCard(story,highlight=false){
 const article=document.createElement('article')
 article.className=highlight?'headline headlineLead':'headline'
 const meta=document.createElement('p')
 meta.className='headlineMeta'
 const time=document.createElement('time')
 time.dateTime=story.date
 time.textContent=story.date
 meta.append(time,' · '+story.subject+' · '+story.label)
 const heading=document.createElement(highlight?'h2':'h3')
 const link=document.createElement('a')
 link.href=story.url
 link.target='_blank'
 link.rel='noopener noreferrer'
 link.textContent=story.title
 heading.append(link)
 article.append(meta,heading)
 if(!story.issuer){
  const note=document.createElement('small')
  note.textContent='Property news lead · verify with the original report'
  article.append(note)
 }
 return article
}

function renderNews(){
 const {asOf,stories}=newsSnapshot()
 const filtered=stories.filter(story=>newsFilter==='all'||(newsFilter==='primaris'?story.issuer:story.topic===newsFilter))
 const list=$('newsStories')
 list.replaceChildren()
 const coverage=$('newsCoverage')
 if(!asOf){
  coverage.textContent='No successful news snapshot is available.'
 }else{
  const old=Date.now()-Date.parse(asOf)>7*864e5?' · Snapshot more than a week old':''
  coverage.textContent=filtered.length+' stories · 90 days through '+asOf+old
 }
 if(!filtered.length){
  const empty=document.createElement('p')
  empty.className='newsEmpty'
  empty.textContent='No stories in this filter for the available snapshot.'
  list.append(empty)
  return
 }
 const recent=Date.parse(filtered[0].date)-14*864e5
 const lead=filtered.reduce((best,story)=>
  Date.parse(story.date)>=recent&&newsPriority[story.topic]>newsPriority[best.topic]?story:best
 )
 list.append(storyCard(lead,true))
 for(const story of filtered)if(story!==lead)list.append(storyCard(story))
}
