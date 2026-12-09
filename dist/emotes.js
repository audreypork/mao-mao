// Local poses leave the gameplay root, held items and collision position intact.
export function createEmotes(rig){
 const {body,head,limbs}=rig;
 let kind=null,elapsed=0;
 function cancel(){kind=null;elapsed=0;rig.setExpression?.('sparkle');body.position.set(0,0,0);body.rotation.set(0,0,0);head.rotation.set(0,0,0);for(const limb of Object.values(limbs)){limb.rotation.set(0,0,0);limb.userData?.straighten?.(0)}}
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
   // A one-paw wave on the side away from the tail: the arm swings out beside the head (never through it) and stays joined at the shoulder.
   const wave=Math.sin(elapsed*11)*smooth((elapsed-.2)/.25)*strength;
   limbs.leftArm.userData?.straighten?.(strength);limbs.leftArm.rotation.z=-(1.5+wave*.22)*strength;limbs.leftArm.rotation.x=.3*strength;
   limbs.rightArm.rotation.z=.1*strength;
   body.position.y=Math.abs(Math.sin(elapsed*5.5))*.035*strength;body.rotation.z=.045*strength;head.rotation.z=-(.09+wave*.025)*strength;
   rig.setExpression?.(strength>.4?'happy':'sparkle')}
  else if(kind==='wink'){rig.setExpression?.(strength>.35?'wink':'sparkle');head.rotation.z=-.16*strength;}
  else{body.rotation.x=-Math.PI/2*strength;body.position.y=.40*strength;limbs.leftArm.rotation.z=-1.1*strength;limbs.rightArm.rotation.z=1.1*strength;limbs.leftLeg.rotation.z=.18*strength;limbs.rightLeg.rotation.z=-.18*strength;head.rotation.z=.2*strength}
  return true;
 }};
}
