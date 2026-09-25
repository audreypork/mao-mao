// The same tile model drives placement, furniture geometry and movement collision.
export const GRID=Object.freeze({columns:6,rows:5,size:1.55,minX:-4.65,minZ:-3.875});
export const FOOTPRINT=1.50;
export function centerOf(column,row){return{x:GRID.minX+(column+.5)*GRID.size,z:GRID.minZ+(row+.5)*GRID.size}}
export function tileAt(x,z){return{column:Math.floor((x-GRID.minX)/GRID.size),row:Math.floor((z-GRID.minZ)/GRID.size)}}
export function initialLayout(){return[
 {id:'fridge',kind:'fridge',column:0,row:0,rotation:0},
 {id:'counter-1',kind:'counter',column:1,row:0,rotation:0},
 {id:'counter-2',kind:'counter',column:2,row:0,rotation:0},
 {id:'counter-3',kind:'counter',column:3,row:0,rotation:0},
 {id:'counter-4',kind:'counter',column:4,row:0,rotation:0},
 {id:'counter-5',kind:'counter',column:0,row:2,rotation:1},
 {id:'counter-6',kind:'counter',column:2,row:2,rotation:0},
 {id:'counter-7',kind:'counter',column:5,row:3,rotation:3}
]}
export function occupied(layout,column,row,exceptId){return layout.find(p=>p.id!==exceptId&&p.column===column&&p.row===row)}
export function fridgeFront(piece){const [dx,dy]=[[0,1],[1,0],[0,-1],[-1,0]][piece.rotation];return{column:piece.column+dx,row:piece.row+dy}}
export function validateFridgeClearance(layout){for(const fridge of layout.filter(p=>p.kind==='fridge')){const front=fridgeFront(fridge);if(front.column<0||front.column>=GRID.columns||front.row<0||front.row>=GRID.rows)return 'The fridge door needs a clear square inside the kitchen.';if(occupied(layout,front.column,front.row))return 'Keep the square in front of the fridge clear.'}return null}
export function rotatePiece(layout,id){const piece=layout.find(p=>p.id===id);if(!piece)return{ok:false,reason:'Choose a piece first.'};const rotation=(piece.rotation+1)%4;const reason=validateFridgeClearance(layout.map(p=>p.id===id?{...p,rotation}:p));if(reason)return{ok:false,reason};piece.rotation=rotation;return{ok:true}}
export function validatePlacement(layout,id,column,row){
 if(!layout.some(p=>p.id===id))return 'Choose a piece first.';
 if(!Number.isInteger(column)||!Number.isInteger(row)||column<0||column>=GRID.columns||row<0||row>=GRID.rows)return 'Keep the piece inside the 6 × 5 kitchen.';
 if(occupied(layout,column,row,id))return 'That square is already taken.';
 const candidate=layout.map(p=>p.id===id?{...p,column,row}:p),blocked=new Set(candidate.map(p=>`${p.column},${p.row}`));
 const clearance=validateFridgeClearance(candidate);if(clearance)return clearance;
 const open=[];for(let r=0;r<GRID.rows;r++)for(let c=0;c<GRID.columns;c++)if(!blocked.has(`${c},${r}`))open.push([c,r]);
 if(!open.length)return 'Leave some room to walk.';
 const queue=[open[0]],seen=new Set();while(queue.length){const[c,r]=queue.shift(),key=`${c},${r}`;if(seen.has(key))continue;seen.add(key);for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const x=c+dx,y=r+dy,k=`${x},${y}`;if(x>=0&&x<GRID.columns&&y>=0&&y<GRID.rows&&!blocked.has(k)&&!seen.has(k))queue.push([x,y])}}
 if(seen.size!==open.length)return 'Leave a connected path through the kitchen.';
 return null;
}
export function movePiece(layout,id,column,row){const reason=validatePlacement(layout,id,column,row);if(reason)return{ok:false,reason};const piece=layout.find(p=>p.id===id);piece.column=column;piece.row=row;return{ok:true}}
export function collisionBounds(layout){return layout.map(p=>{const c=centerOf(p.column,p.row);return{minX:c.x-FOOTPRINT/2,maxX:c.x+FOOTPRINT/2,minZ:c.z-FOOTPRINT/2,maxZ:c.z+FOOTPRINT/2}})}
