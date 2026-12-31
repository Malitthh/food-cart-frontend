export const THEME_KEY = 'shop.theme';
const VISIT_KEY = 'shop.visit';

/** The bee of the logo flies in on the next page too, as on the first one. For somebody who has just signed in. */
export const greetAgain = () => sessionStorage.removeItem(VISIT_KEY);

/**
 * Runs before the first paint. It sets the chosen colours, so a dark page never flashes white,
 * and it marks the first page of a visit, where the bee of the logo flies in once. Her blink ends last.
 * A page that the browser kept for its back button is loaded again: the person may have signed out since.
 */
export const FIRST_PAINT_SCRIPT = `try{const r=document.documentElement,t=localStorage.getItem('${THEME_KEY}');
if(t==='light'||t==='dark')r.dataset.theme=t;
if(!sessionStorage.getItem('${VISIT_KEY}')){sessionStorage.setItem('${VISIT_KEY}','1');r.dataset.arrival='';
addEventListener('animationend',e=>{if(e.animationName==='bee-blink')delete r.dataset.arrival})}}catch{}
addEventListener('pageshow',e=>{if(e.persisted)location.reload()})`;
