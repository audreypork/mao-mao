// Local poses leave the gameplay root, held items and collision position intact.
export function createEmotes(rig){
 const {body,head,limbs}=rig;
 let kind=null,elapsed=0;
 const shoulder=limbs.leftArm.position?{x:limbs.leftArm.position.x,y:limbs.leftArm.position.y}:null;
 function cancel(){kind=null;elapsed=0;rig.setExpression?.('sparkle');body.position.set(0,0,0);body.rotation.set(0,0,0);head.rotation.set(0,0,0);for(const limb of Object.values(limbs)){limb.rotation.set(0,0,0);limb.userData?.straighten?.(0)}if(shoulder)limbs.leftArm.position.set(shoulder.x,shoulder.y,limbs.leftArm.position.z);rig.tail?.rotation.set(0,0,0);rig.setApronDrape?.(0)}
 return {get active(){return kind!==null},get snapshot(){return kind?{kind,elapsed}:null},
 sync(pose){
  if(!pose||!['cheer','flop','wink'].includes(pose.kind)||!Number.isFinite(pose.elapsed)||pose.elapsed<0||pose.elapsed>=(pose.kind==='flop'?2:1.5)){if(kind)cancel();return}
  if(kind!==pose.kind)cancel();kind=pose.kind;elapsed=pose.elapsed;
 },start(name){if(kind||!['cheer','flop','wink'].includes(name))return false;cancel();kind=name;return true},cancel,update(dt){
  if(!kind)return false;elapsed+=dt;const duration=kind==='flop'?2:1.5;
  if(elapsed>=duration){cancel();return false}
  const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
  const strength=smooth(elapsed/.3)*smooth((duration-elapsed)/.45);
  if(kind==='cheer'){
   // A one-paw wave on the side away from the tail: the arm pivots from deeper inside the shirt and stretches straight, so the sleeve stays joined while the paw clears the big head.
   const wave=Math.sin(elapsed*11)*smooth((elapsed-.2)/.25)*strength;
   limbs.leftArm.userData?.straighten?.(strength);if(shoulder)limbs.leftArm.position.set(shoulder.x+.07*strength,shoulder.y-.14*strength,limbs.leftArm.position.z);limbs.leftArm.rotation.z=-(1.7+wave*.2)*strength;limbs.leftArm.rotation.x=.15*strength;
   limbs.rightArm.rotation.z=.1*strength;
   body.position.y=Math.abs(Math.sin(elapsed*5.5))*.035*strength;body.rotation.z=-.05*strength;head.rotation.z=-.03*strength;
   rig.setExpression?.(strength>.4?'happy':'sparkle')}
  else if(kind==='wink'){rig.setExpression?.(strength>.35?'wink':'sparkle');// Tilt the whole cat, not just the head, so the neck stays tucked into the collar.
   body.rotation.z=-.07*strength;head.rotation.z=-.05*strength;}
  else{
   // Play dead: flop onto the back with arms flung out, lying flat on the floor (no floating) with the tail curled along its side, X X eyes.
   const land=smooth(elapsed/.35),twitch=elapsed>1.05&&elapsed<1.35?Math.sin((elapsed-1.05)*Math.PI/.3)*.25:0;
   body.rotation.x=-(Math.PI/2-.2)*land*strength;body.position.y=(.185+Math.sin(Math.min(1,elapsed/.35)*Math.PI)*.08)*strength;
   limbs.leftArm.rotation.set(.7*strength,0,-.9*strength);limbs.rightArm.rotation.set(.7*strength,0,.9*strength);
   limbs.leftLeg.rotation.set(-twitch*strength,0,.16*strength);limbs.rightLeg.rotation.set(0,0,-.16*strength);
   head.rotation.z=.12*strength;
   if(rig.tail)rig.tail.rotation.set(0,-1.2*strength,0);
   rig.setApronDrape?.(land*strength);
   rig.setExpression?.(strength>.4?'dead':'sparkle')}
  return true;
 }};
}
