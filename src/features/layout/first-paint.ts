export const THEME_KEY = 'shop.theme';

/**
 * Runs before the first paint. It sets the chosen colours, so a dark page never flashes white,
 * and it marks the first page of a visit, where the cow of the logo says hello once. Her blink ends last.
 * A page that the browser kept for its back button is loaded again: the person may have signed out since.
 */
export const FIRST_PAINT_SCRIPT = `try{const r=document.documentElement,t=localStorage.getItem('${THEME_KEY}');
if(t==='light'||t==='dark')r.dataset.theme=t;
if(!sessionStorage.getItem('shop.visit')){sessionStorage.setItem('shop.visit','1');r.dataset.arrival='';
addEventListener('animationend',e=>{if(e.animationName==='cow-blink')delete r.dataset.arrival})}}catch{}
addEventListener('pageshow',e=>{if(e.persisted)location.reload()})`;
