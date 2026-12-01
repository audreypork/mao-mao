import {createPhone} from '../../dist/clover-phone.js';
export function phoneHarness(makePhone=createPhone){
 const keys=['document','window','matchMedia','setTimeout','clearTimeout'],saved=Object.fromEntries(keys.map(k=>[k,globalThis[k]]));
 let now=0,serial=0,button,created=[];const timers=new Map(),pagehide=[];
 function element(){const nodes=new Map();return{nodes,listeners:{},style:{},hidden:false,disabled:false,textContent:'',open:false,children:[],get childNodes(){return this.children},querySelectorAll(){return []},hidePopover(){this.popoverOpen=false},showPopover(){this.popoverOpen=true},append(...items){this.children.push(...items)},replaceChildren(...items){this.children=items},classList:{add(){},remove(){},toggle(){}},setAttribute(){},addEventListener(type,fn){this.listeners[type]=fn},focus(){},showModal(){this.open=true},close(){this.open=false},getBoundingClientRect:()=>({left:0,top:0,width:100,height:100}),querySelector(s){if(!nodes.has(s))nodes.set(s,element());return nodes.get(s)}}}
 globalThis.document={getElementById:()=>button,querySelector:()=>button,createElement(){const el=element();created.push(el);return el},body:{append(){}},addEventListener(){},hidden:false};
 globalThis.window={addEventListener:(type,fn)=>{if(type==='pagehide')pagehide.push(fn)}};globalThis.matchMedia=()=>({matches:false});
 globalThis.setTimeout=(fn,ms=0)=>{const id=++serial;timers.set(id,{at:now+ms,fn});return id};globalThis.clearTimeout=id=>timers.delete(id);
 function advance(ms){const end=now+ms;for(let n=0;n<10000;n++){const next=[...timers].sort((a,b)=>a[1].at-b[1].at)[0];if(!next||next[1].at>end)break;now=next[1].at;timers.delete(next[0]);next[1].fn()}now=end}
 return{advance,make(options){button=element();globalThis.document.activeElement=button;created=[];const phone=makePhone(options);return{phone,button,dialog:created[0],nodes:created[0].nodes,celebration:created[1]}},restore(){for(const fn of pagehide)fn();for(const key of keys){if(saved[key]===undefined)delete globalThis[key];else globalThis[key]=saved[key]}}};
}
export function acceptGift(ui,h){ui.nodes.get('.phone-answer').onclick();ui.nodes.get('.phone-next').onclick();ui.nodes.get('.phone-next').onclick();h.advance(200);ui.nodes.get('.phone-next').onclick();ui.nodes.get('.phone-next').onclick();h.advance(2200)}
export function finishConversation(ui,h){ui.phone.update();ui.nodes.get('.phone-next').onclick();ui.nodes.get('.phone-next').onclick();h.advance(200);ui.nodes.get('.phone-next').onclick();ui.nodes.get('.phone-next').onclick();h.advance(200)}
