// Idle life for a rat seated at a garden table: hands around its mug on the table, a two-handed sip
// now and then, and (with a partner) taking turns chatting: the talker bobs and waves a paw, the
// listener nods along. Every pose eases toward its target so turns blend instead of snapping.
const NECK_Y=.86;
const ease=(value,target,dt,rate=8)=>value+(target-value)*(1-Math.exp(-rate*dt));

// partner: 0 alone, 1 or -1 to take turns with the rat opposite. tableY is the table top in the rat's own space.
export function createSeatedIdle(rig,{mug,tableY=.57,partner=0,seed=0}={}){
 const arms=[rig.limbs.leftArm,rig.limbs.rightArm],head=rig.head,headRest=head.rotation.clone(),headY=head.position.y,headZ=head.position.z;
 const rest={y:tableY+.005,z:.42},sipAt={y:.86,z:.33};
 let time=seed*3.1,sip=0,sipTimer=2+seed%3,sipping=false,expression='';
 const pose={arm:-1.1,lift:0,wave:0,nod:0,bob:0};
 const say=name=>{if(name!==expression){expression=name;rig.setExpression?.(name)}};
 return {update(dt){
  time+=dt;
  // Pairs share a clock: the turn passes back and forth every three seconds or so.
  const turn=Math.floor((time-seed*3.1)/3.2)%2,talking=partner!==0&&(turn===0)===(partner>0);
  // Sips happen while quiet: alone, or while the other rat is talking.
  sipTimer-=dt;if(!sipping&&sipTimer<=0&&!talking){sipping=true;sip=0}
  if(sipping){sip+=dt;if(sip>2.1){sipping=false;sipTimer=3+((seed*7+time)%3)}}
  const lift=sipping?Math.sin(Math.min(1,sip/2.1)*Math.PI)**.6:0;
  pose.lift=lift;
  pose.wave=ease(pose.wave,talking&&!sipping?1:0,dt,5);
  pose.nod=ease(pose.nod,!talking&&partner&&!sipping?1:0,dt,4);
  const armAngle=-1.25-.6*lift;
  // Both paws cradle the mug; a talking rat lifts its outer paw and waves it with the chatter.
  arms.forEach((arm,i)=>{
   const gesture=i===1?pose.wave:0;
   // Paws tuck in to hug the mug (arms otherwise splay out); the chatting paw lifts off and bobs over the table.
   const side=i?1:-1,hug=-side*(.66+.04*lift);
   arm.rotation.x=armAngle*(1-gesture)+gesture*(-1.05+.2*Math.sin(time*5.3));
   arm.rotation.z=hug*(1-gesture)+gesture*side*(.38+.1*Math.sin(time*3.7));
  });
  mug.position.set(-.02*pose.wave,rest.y+(sipAt.y-rest.y)*lift,rest.z+(sipAt.z-rest.z)*lift);
  mug.rotation.set(-.55*Math.max(0,lift-.55)/.45,0,0);
  // Head: tips back to drink, bobs while talking, nods while listening.
  const tilt=-.13*Math.max(0,lift-.4)/.6+pose.nod*.06*Math.max(0,Math.sin(time*3.4)),sway=pose.wave*.06*Math.sin(time*6.3);
  head.rotation.x=headRest.x+tilt;head.rotation.z=headRest.z+sway;
  // Pivot at the collar, not the head's centre, so the neck never swings out of the shirt.
  const d=headY-NECK_Y;
  head.position.x=-d*Math.sin(sway);
  head.position.y=NECK_Y+d*Math.cos(sway)*Math.cos(tilt)+pose.wave*.008*Math.abs(Math.sin(time*6.3));
  head.position.z=headZ+d*Math.cos(sway)*Math.sin(tilt);
  say(lift>.5?'sleepy':talking?'happy':'relaxed');
  rig.update(dt);
 }};
}
