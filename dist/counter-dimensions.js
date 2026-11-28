// Midpoint of the former 0.78 service top and 1.14 preparation worktop.
export const COUNTER_TOP=.96;
export const COUNTER_CUP_Y=COUNTER_TOP+.005;
export const CABINET_HEIGHT=COUNTER_TOP-.235;
export const CABINET_CENTER=(COUNTER_TOP-.025)/2;
export const CHARACTER_RADIUS=.55;
// Keep the entire mouse silhouette outside the serving sill, including the snout.
export const CUSTOMER_LANE_X=-4.93-.62/2-CHARACTER_RADIUS-.05;
export function clearOfFurniture(x,z,bounds,radius=CHARACTER_RADIUS){return !bounds.some(c=>x+radius>c.minX&&x-radius<c.maxX&&z+radius>c.minZ&&z-radius<c.maxZ)}
