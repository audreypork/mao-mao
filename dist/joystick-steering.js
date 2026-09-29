// Anchor each gesture to its starting view so holding sideways turns once,
// rather than feeding the rotating camera back into an endless circle.
export function steerJoystick(x,y,startYaw,yaw,dt){
 const length=Math.hypot(x,y);
 if(length===0)return{dx:0,dz:0,yaw};
 const scale=1/Math.max(1,length),dx=(Math.cos(startYaw)*x+Math.sin(startYaw)*y)*scale,dz=(-Math.sin(startYaw)*x+Math.cos(startYaw)*y)*scale;
 const target=Math.atan2(-dx,-dz),difference=Math.atan2(Math.sin(target-yaw),Math.cos(target-yaw));
 return{dx,dz,yaw:yaw+difference*(1-Math.exp(-10*Math.max(0,dt)))};
}
