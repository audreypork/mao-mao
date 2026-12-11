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
 // auds (Dec 11): one teardrop shape whose point faces the target, with a picture of the thing inside.
 const marker=document.createElement('div');marker.className='lesson-marker';marker.setAttribute('aria-hidden','true');marker.hidden=true;
 marker.innerHTML='<span class="lesson-marker-drop"><span class="lesson-marker-pic"></span></span>';
 document.body.append(marker);
 const pic=marker.querySelector('.lesson-marker-pic');let shown=null;
 return{
  hide(){marker.hidden=true},
  show(ndc,rect,{edgeOnly=false,picture=null}={}){
   const place=lessonMarkerPlacement(ndc);if(!place||(edgeOnly&&!place.edge)){marker.hidden=true;return}
   marker.hidden=false;marker.classList.toggle('on-edge',place.edge);
   // Keep the whole teardrop (point included) on screen.
   const pad=place.edge?90:0,clamp=(v,lo,hi)=>Math.min(Math.max(v,lo),hi);
   marker.style.left=clamp(rect.left+place.x*rect.width,rect.left+pad,rect.right-pad)+'px';marker.style.top=clamp(rect.top+place.y*rect.height,rect.top+pad,rect.bottom-pad)+'px';
   marker.style.setProperty('--marker-angle',place.angle+'deg');
   const key=picture?.src??picture?.html??'';
   if(key!==shown){shown=key;pic.innerHTML=picture?.src?`<img src="${picture.src}" alt="">`:picture?.html??''}
  }
 };
}
