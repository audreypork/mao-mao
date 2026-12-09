// Limit presentation work independently of simulation elapsed time.
export function createFrameGate(fps=60){
 const interval=1000/fps;let next=-Infinity;
 return now=>{if(now+.01<next)return false;next=Number.isFinite(next)&&now-next<interval?next+interval:now+interval;return true};
}
// Routes depend on floor geometry and work bounds, not sub-tile walking progress.
// Actor avoidance remains live and is deliberately not cached here.
export function createRouteCache(){
 let signature='',paths=new Map();
 return{
  prepare(layout,columns,rows){const next=JSON.stringify([columns,rows,layout.map(p=>[p.id,p.kind,p.column,p.row,p.rotation,!!p.stored])]);if(next!==signature){signature=next;paths.clear()}},
  get(start,target,bounds,compute){const key=JSON.stringify([start,target,bounds]);if(!paths.has(key)){if(paths.size>=2048)paths.clear();paths.set(key,compute())}const path=paths.get(key);return path?.map(p=>({...p}))??null}
 };
}
