// A cat standing still still breathes, swishes its tail and flicks an ear now and then.
// Only the tail, ears and a tiny breath are touched, so emotes and walking own every other joint.
export function createIdle(rig,random=Math.random){
 const tail=rig.tail,ears=(rig.ears??[]).filter(Boolean);
 let time=random()*10,flickAt=3+random()*4,flick=-1,twitchAt=4+random()*5,twitch=-1,twitchEar=0;
 const pulse=(t,length)=>t<0||t>length?0:Math.sin(Math.PI*t/length)**2;
 return{
  // calm is 1 when standing still and 0 at a full walk; returns the breath offset for the body.
  update(dt,calm=1){
   dt=Math.max(0,Math.min(dt,.1));time+=dt;
   if(flick<0&&time>=flickAt){flick=0}if(flick>=0){flick+=dt;if(flick>.9){flick=-1;flickAt=time+4+random()*5}}
   if(twitch<0&&time>=twitchAt){twitch=0;twitchEar=random()<.5?0:1}if(twitch>=0){twitch+=dt;if(twitch>.32){twitch=-1;twitchAt=time+5+random()*6}}
   if(tail){
    // A slow, uneven swish with an occasional curl of the tip, never a metronome.
    const swish=Math.sin(time*1.7)*.13+Math.sin(time*.63+1.3)*.06,curl=pulse(flick,.9);
    tail.rotation.y=swish*(.7+.3*calm)+curl*.10*calm;
    tail.rotation.z=curl*.16*calm;
    tail.rotation.x=Math.sin(time*.9)*.03*calm;
   }
   ears.forEach((ear,i)=>{ear.rotation.x=i===twitchEar?-pulse(twitch,.32)*.35*calm:0});
   return Math.sin(time*2.1)*.008*calm;
  },
  reset(){if(tail)tail.rotation.set(0,0,0);ears.forEach(ear=>ear.rotation.x=0)}
 };
}
