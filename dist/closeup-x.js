// Shared way out of every station close-up / mini game (auds, Dec 2026):
// a small hand-cut close button top right, and the X key. Both leave the
// close-up and stop whatever you were in the middle of. Esc still works too.
export function addCloseupExit(root,close){
 const button=document.createElement('button');
 button.type='button';button.className='closeup-x';
 button.setAttribute('aria-label','Leave (X)');button.title='Leave (X)';
 button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>';
 // Stop pointer events here so a click on the button never starts a drag or a hold underneath.
 button.addEventListener('pointerdown',e=>e.stopPropagation());
 button.onclick=e=>{e.preventDefault();e.stopPropagation();close()};
 (root.querySelector('section')||root).append(button);
 root.addEventListener('keydown',e=>{if(isExitKey(e)){e.preventDefault();e.stopPropagation();close()}});
 return button;
}
export const isExitKey=e=>!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.repeat&&(e.key==='x'||e.key==='X');
