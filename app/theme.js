const themeNames=['market','dark','retro','newsprint']
const themeStorageKey='omni:theme'

function applyTheme(value){
 const theme=themeNames.includes(value)?value:'market'
 document.documentElement?.setAttribute('data-theme',theme)
 return theme
}

let activeTheme='market'
try{activeTheme=applyTheme(localStorage.getItem(themeStorageKey))}catch{applyTheme(activeTheme)}

function chooseTheme(value){
 activeTheme=applyTheme(value)
 refreshCompanyQuote()
 try{localStorage.setItem(themeStorageKey,activeTheme)}catch{/* The current page can still use the selection. */}
}
