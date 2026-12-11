// The same tile model drives placement, furniture geometry and movement collision.
export const GRID=Object.seal({columns:6,rows:5,size:1.55,minX:-4.65,minZ:-3.875});
// The renovation grows the kitchen one column to the right and one row towards the front (bottom of the screen).
export function setKitchenExpanded(expanded){GRID.columns=expanded?7:6;GRID.rows=expanded?6:5}
export const FOOTPRINT=1.50;
export const CUSTOMER_ENTRY=Object.freeze({column:0,row:2,side:'left'});
// The garden door opens onto this square, so nothing may be placed on it.
export const DOOR_TILE=Object.freeze({column:0,row:4});
export function isDoorTile(column,row){return column===DOOR_TILE.column&&row===DOOR_TILE.row}
export function centerOf(column,row){return{x:GRID.minX+(column+.5)*GRID.size,z:GRID.minZ+(row+.5)*GRID.size}}
export function tileAt(x,z){return{column:Math.floor((x-GRID.minX)/GRID.size),row:Math.floor((z-GRID.minZ)/GRID.size)}}
export function kitchenTileAt(x,z){const tile=tileAt(x,z);return tile.column>=0&&tile.column<GRID.columns&&tile.row>=0&&tile.row<GRID.rows?tile:null}
export function clampedTileAt(x,z){const tile=tileAt(x,z);return{column:Math.max(0,Math.min(GRID.columns-1,tile.column)),row:Math.max(0,Math.min(GRID.rows-1,tile.row))}}
export function initialLayout({unplaced=false}={}){return[
 {id:'counter-1',kind:'counter',column:unplaced?0:2,row:0,rotation:0},
 {id:'counter-2',kind:'counter',column:unplaced?1:3,row:0,rotation:0},
 {id:'counter-3',kind:'counter',column:unplaced?2:4,row:0,rotation:0},
 {id:'counter-6',kind:'counter',column:unplaced?3:5,row:0,rotation:0},
 {id:'counter-4',kind:'counter',column:unplaced?4:0,row:0,rotation:0},
 {id:'bin',kind:'bin',column:unplaced?5:1,row:unplaced?0:4,rotation:0},
 {id:'order-counter',kind:'order-counter',column:0,row:2,rotation:1,fixed:true},
 {id:'return-counter',kind:'order-counter',column:0,row:3,rotation:1,fixed:true}
]}
export function occupied(layout,column,row,exceptId){return layout.find(p=>!p.stored&&p.id!==exceptId&&p.column===column&&p.row===row)}
// Every piece has a front: rotation 0 faces +row (the counter drawers, the fridge door), then turns clockwise.
export const FRONT_DIRECTIONS=[[0,1],[1,0],[0,-1],[-1,0]];
export function pieceFront(piece){const [dx,dy]=FRONT_DIRECTIONS[((piece.rotation??0)%4+4)%4];return{column:piece.column+dx,row:piece.row+dy,direction:[dx,dy],rotation:((piece.rotation??0)%4+4)%4}}
export function fridgeFront(piece){const [dx,dy]=[[0,1],[1,0],[0,-1],[-1,0]][piece.rotation];return{column:piece.column+dx,row:piece.row+dy}}
export function fridgeBlockers(layout){return [...new Set(layout.filter(p=>p.kind==='fridge'&&!p.stored).map(fridge=>{const front=fridgeFront(fridge);return occupied(layout,front.column,front.row)?.id}).filter(Boolean))]}
export function validateFridgeClearance(layout){for(const fridge of layout.filter(p=>p.kind==='fridge'&&!p.stored)){const front=fridgeFront(fridge);if(front.column<0||front.column>=GRID.columns||front.row<0||front.row>=GRID.rows)return 'The fridge door needs a clear square inside the kitchen.';if(occupied(layout,front.column,front.row))return 'Keep the square in front of the fridge clear.'}return null}
export function rotatePiece(layout,id){const piece=layout.find(p=>p.id===id);if(!piece)return{ok:false,reason:'Choose a piece first.'};if(piece.fixed)return{ok:false,reason:'This fixture stays in place.'};if(!['fridge','ice-dispenser','counter','bin'].includes(piece.kind))return{ok:false,reason:'This piece does not rotate.'};const rotation=(piece.rotation+1)%4;const reason=validateFridgeClearance(layout.map(p=>p.id===id?{...p,rotation}:p));if(reason)return{ok:false,reason};piece.rotation=rotation;return{ok:true}}
export function validatePlacement(layout,id,column,row){
 const piece=layout.find(p=>p.id===id);if(!piece)return 'Choose a piece first.';
 if(piece.fixed)return 'This fixture stays in place.';
 if(!Number.isInteger(column)||!Number.isInteger(row)||column<0||column>=GRID.columns||row<0||row>=GRID.rows)return `Keep the piece inside the ${GRID.columns} × ${GRID.rows} kitchen.`;
 if(isDoorTile(column,row))return 'Keep the doorway clear.';
 if(occupied(layout,column,row,id))return 'That square is already taken.';
 const candidate=layout.map(p=>p.id===id?{...p,column,row,stored:false}:p);
 const clearance=validateFridgeClearance(candidate);if(clearance)return clearance;
 return null;
}
export function movePiece(layout,id,column,row){const reason=validatePlacement(layout,id,column,row);if(reason)return{ok:false,reason};const piece=layout.find(p=>p.id===id);piece.column=column;piece.row=row;if(piece.stored)piece.stored=false;return{ok:true}}
export function collisionBounds(layout){return layout.filter(p=>!p.stored).map(p=>{const c=centerOf(p.column,p.row);if(p.kind==='order-counter')return{minX:c.x-FOOTPRINT/2,maxX:c.x,minZ:c.z-FOOTPRINT/2,maxZ:c.z+FOOTPRINT/2};return{minX:c.x-FOOTPRINT/2,maxX:c.x+FOOTPRINT/2,minZ:c.z-FOOTPRINT/2,maxZ:c.z+FOOTPRINT/2}})}

// Older saves may have something standing in the doorway: move it to the nearest free square, or store it.
export function clearDoorway(layout){const piece=layout.find(p=>!p.stored&&!p.fixed&&isDoorTile(p.column,p.row));if(!piece)return null;
 const tiles=[];for(let row=0;row<GRID.rows;row++)for(let column=0;column<GRID.columns;column++)tiles.push({column,row,d:Math.abs(column-DOOR_TILE.column)+Math.abs(row-DOOR_TILE.row)});
 tiles.sort((a,b)=>a.d-b.d);for(const t of tiles)if(!validatePlacement(layout,piece.id,t.column,t.row)){piece.column=t.column;piece.row=t.row;return piece.id}
 piece.stored=true;return piece.id}
