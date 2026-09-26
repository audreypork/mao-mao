export function dropMatches(point,target,start,radius=65){return Math.hypot(point.x-target.x,point.y-target.y)<=radius&&Math.hypot(point.x-start.x,point.y-start.y)>=12}
export function lockProgress(startX,currentX,width){return Math.max(0,Math.min(1,(currentX-startX)/Math.max(40,Math.min(100,width*.10))))}
