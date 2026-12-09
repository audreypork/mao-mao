import {staffRole} from './staff-roles.js';
import {GRID} from './layout.js?v=barista-handoff1';
export function workerAreaSize(person){const sizes=staffRole(person)==='server'?[5,6,7]:[3,4,5];return sizes.includes(person?.workAreaSize)?person.workAreaSize:sizes[0]}
// Roll once per saved candidate; reopening Clover never rerolls the shortlist.
export function rollWorkerArea(random=Math.random){const roll=random();return roll<.95?3:roll<.995?4:5}
export function squareWorkArea(home,size=3){
 if(!home)return null;
 const width=Math.min(size,GRID.columns),height=Math.min(size,GRID.rows);
 const minColumn=Math.max(0,Math.min(GRID.columns-width,home.column-Math.floor((size-1)/2)));
 const minRow=Math.max(0,Math.min(GRID.rows-height,home.row-Math.floor((size-1)/2)));
 return{minColumn,minRow,maxColumn:minColumn+width-1,maxRow:minRow+height-1,size};
}
export function inWorkArea(area,tile){return !area||tile.column>=area.minColumn&&tile.column<=area.maxColumn&&tile.row>=area.minRow&&tile.row<=area.maxRow}
export function areaTiles(area){const tiles=[];if(area)for(let row=area.minRow;row<=area.maxRow;row++)for(let column=area.minColumn;column<=area.maxColumn;column++)tiles.push({column,row});return tiles}
