const themeNames=['meridian','obsidian','blueprint','folio','copper']
const themeStorageKey='omni:theme'
const legacyThemes={market:'meridian',dark:'obsidian',retro:'blueprint',newsprint:'folio'}
function applyTheme(value){
 const corrected=legacyThemes[value]||value
 const theme=themeNames.includes(corrected)?corrected:'meridian'
 document.documentElement?.setAttribute('data-theme',theme)
 return theme
}
let activeTheme='meridian',themeTransition
try{activeTheme=applyTheme(localStorage.getItem(themeStorageKey))}catch{applyTheme(activeTheme)}
function chooseTheme(value){
 if(!themeNames.includes(value)||value===activeTheme)return
 const root=document.documentElement
 const update=()=>{activeTheme=applyTheme(value);try{localStorage.setItem(themeStorageKey,activeTheme)}catch{};refreshCompanyQuote()}
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 themeTransition?.skipTransition()
 if(!reduced&&document.startViewTransition){
  themeTransition=document.startViewTransition(update)
 }else{
  update()
  if(!reduced)document.querySelector('main')?.animate([{opacity:.4,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:360,easing:'ease-out'})
 }
}
const darkTheme=()=>['obsidian','blueprint'].includes(activeTheme)
