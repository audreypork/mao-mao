// Shape and colour both identify drinks, even when the patience colour changes.
export function customerOrderArt(kind){
 const matcha=kind==='matcha',milk=kind==='latte';
 const cup=matcha?'#668747':milk?'#ce9b63':'#956044',drink=matcha?'#9cc55d':milk?'#e3bd8b':'#493022';
 const symbol=matcha?'<path d="M17 34c-1-10 6-14 15-14 0 9-5 16-15 14Z" fill="#edf5d7"/><path d="m17 35 11-11" stroke="#668747" stroke-width="2" stroke-linecap="round"/>':milk?'<path d="M17 24q5-5 8 0 3-5 7 0 1 5-7 10-8-5-8-10Z" fill="#fff6e4"/>':'<ellipse cx="24" cy="28" rx="6" ry="9" transform="rotate(30 24 28)" fill="#f7ddbb"/><path d="M27 21c-9 4 2 10-7 14" fill="none" stroke="#956044" stroke-width="2"/>';
 return `<svg viewBox="0 0 52 48" aria-hidden="true"><path d="M36 16h5c11 0 11 17 0 17h-5" fill="none" stroke="${cup}" stroke-width="4"/><path d="M9 14h28v20q0 10-14 10T9 34Z" fill="${cup}"/><ellipse cx="23" cy="14" rx="14" ry="4" fill="#fff5de"/><ellipse cx="23" cy="14" rx="11" ry="2.6" fill="${drink}"/>${symbol}<path d="M18 8c-4-3 4-4 0-7M28 8c-4-3 4-4 0-7" fill="none" stroke="${cup}" stroke-width="1.8" stroke-linecap="round"/></svg>`;
}
