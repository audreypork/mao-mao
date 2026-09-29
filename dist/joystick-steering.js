// Phone steering: independent turn and forward/back axes, with room for thumb jitter.
const axis=(value,deadZone)=>Math.sign(value)*Math.max(0,Math.min(1,(Math.abs(value)-deadZone)/(1-deadZone)));
export function steerJoystick(x,y,yaw,dt){
 const turn=axis(x,.22),forward=axis(y,.16);
 // About 60 degrees/second at full deflection; small turns are much gentler.
 const nextYaw=yaw-Math.sign(turn)*turn*turn*1.05*Math.max(0,Math.min(dt,.1));
 const speed=forward*.65;
 return{dx:Math.sin(nextYaw)*speed,dz:Math.cos(nextYaw)*speed,yaw:nextYaw};
}
