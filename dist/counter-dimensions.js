// Midpoint of the former 0.78 service top and 1.14 preparation worktop.
export const COUNTER_TOP=.96;
export const COUNTER_CUP_Y=COUNTER_TOP+.005;
export const CABINET_HEIGHT=COUNTER_TOP-.235;
export const CABINET_CENTER=(COUNTER_TOP-.025)/2;
// Physical torso/feet footprint; heads, ears and tails do not reserve floor space.
export const CHARACTER_RADIUS=.25;
// Keep the entire mouse silhouette outside the serving sill, including the snout.
// Centre of the left wall, which sits flush against the tile edge (GRID.minX - wall/2).
export const LEFT_WALL_X=-4.74;
export const CUSTOMER_LANE_X=LEFT_WALL_X-.62/2-.55-.05;
export function clearOfFurniture(x,z,bounds,radius=CHARACTER_RADIUS){return !bounds.some(c=>{
 const dx=Math.max(c.minX-x,0,x-c.maxX),dz=Math.max(c.minZ-z,0,z-c.maxZ);
 return dx*dx+dz*dz<radius*radius;
})}
