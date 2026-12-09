// Shared font names for canvas/3D text. CSS tokens live in fonts.css.
export const HEADING_FONT="'Grandstander','Fredoka',ui-rounded,system-ui,sans-serif";
export const BODY_FONT="'Fredoka',ui-rounded,system-ui,sans-serif";
export const HEADING_WEIGHT=600;
export const BODY_WEIGHT=500;
export const HEADING_TRACKING=-0.05;
export const BODY_TRACKING=-0.03;
export const headingFont=px=>`${HEADING_WEIGHT} ${px}px ${HEADING_FONT}`;
export const bodyFont=px=>`${BODY_WEIGHT} ${px}px ${BODY_FONT}`;
// Canvas letterSpacing takes px, so scale the em tracking by the font size.
export function applyCanvasFont(ctx,kind,px){
  const heading=kind==='heading';
  ctx.font=heading?headingFont(px):bodyFont(px);
  if('letterSpacing' in ctx)ctx.letterSpacing=`${(heading?HEADING_TRACKING:BODY_TRACKING)*px}px`;
}
// Canvas text drawn before a web font loads falls back to another font, so wait (briefly) first.
export const fontsReady=typeof document==='undefined'||!document.fonts?Promise.resolve():Promise.race([
  Promise.all([document.fonts.load(headingFont(64)),document.fonts.load(bodyFont(32))]),
  new Promise(resolve=>setTimeout(resolve,2500))
]).catch(()=>{});
