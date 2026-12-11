// A small marker over whatever the current lesson hint is talking about. When that thing is off screen
// (or behind the player in first person), the marker slides to the screen edge and points towards it.
const EDGE=.86;

// ndc: the target projected with camera.project(). Returns where to draw the marker in 0..1 screen space,
// whether it sits on the edge, and the arrow angle in degrees (0 points down at the target).
export function lessonMarkerPlacement(ndc){
 if(!ndc||![ndc.x,ndc.y,ndc.z].every(Number.isFinite))return null;
 let {x,y}=ndc;const behind=ndc.z>1;
 if(behind){x=-x;y=-y}
 if(!behind&&Math.abs(x)<=EDGE&&Math.abs(y)<=EDGE)return{x:(x+1)/2,y:(1-y)/2,edge:false,angle:0};
 // Behind the camera and dead centre: send it to the bottom edge, as if the target were behind you.
 if(Math.hypot(x,y)<1e-4){x=0;y=-1}
 const scale=EDGE/Math.max(Math.abs(x),Math.abs(y));x*=scale;y*=scale;
 // Screen y grows downwards; an arrow at 0deg points down.
 const angle=(Math.atan2(-x,-y)*180/Math.PI)||0;
 return{x:(x+1)/2,y:(1-y)/2,edge:true,angle};
}

export function createLessonMarker(){
 const marker=document.createElement('div');marker.className='lesson-marker';marker.setAttribute('aria-hidden','true');marker.hidden=true;
 marker.innerHTML='<svg viewBox="0 0 24 24"><path d="M12 20c-.7 0-1.3-.3-1.7-.9L3.9 10.6C2.9 9.2 3.9 7.3 5.6 7.3h12.8c1.7 0 2.7 1.9 1.7 3.3l-6.4 8.5c-.4.6-1 .9-1.7.9z" fill="currentColor"/></svg>';
 document.body.append(marker);
 return{
  hide(){marker.hidden=true},
  show(ndc,rect,{edgeOnly=false}={}){
   const place=lessonMarkerPlacement(ndc);if(!place||(edgeOnly&&!place.edge)){marker.hidden=true;return}
   marker.hidden=false;marker.classList.toggle('on-edge',place.edge);
   marker.style.left=(rect.left+place.x*rect.width)+'px';marker.style.top=(rect.top+place.y*rect.height)+'px';
   marker.style.setProperty('--marker-angle',place.angle+'deg');
  }
 };
}
