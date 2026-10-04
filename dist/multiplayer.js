import {shouldSkipRealtime} from './network-performance.js?v=capacity2';
import {SESSION_VERSION,validCode} from './multiplayer-state.js?v=capacity2';
const peerLibrary=()=>window.Peer?Promise.resolve():new Promise((resolve,reject)=>{const script=document.createElement('script');script.src=new URL('./vendor/peerjs.min.js',import.meta.url);script.onload=resolve;script.onerror=()=>reject(Error('Could not load multiplayer. Please try again.'));document.head.append(script)});
export function createMultiplayer(hooks){
 let peer=null,connection=null,role='solo',joined=false,roomCode='',roomID='',lastMessage=0,timer=null,attempt=0;
 const invite=new URL(location.href).searchParams.get('room');
 const button=document.createElement('button');button.className='hud-icon';button.hidden=true;button.setAttribute('aria-label','Play with a friend');button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="7" r="3"/><path d="M3 20v-3a6 6 0 0 1 12 0v3M17 4a3 3 0 0 1 0 6m1 3a5 5 0 0 1 3 4v3"/></svg>';document.querySelector('.actions').append(button);
 const status=document.createElement('div');status.className='multiplayer-status';status.hidden=true;status.setAttribute('role','status');document.body.append(status);
 const dialog=document.createElement('dialog');dialog.className='multiplayer-dialog';dialog.setAttribute('aria-labelledby','multiplayer-title');dialog.innerHTML='<button class="mp-close" aria-label="Close">×</button><h2 id="multiplayer-title">Play together</h2><p class="mp-message" role="status"></p><form><label for="mp-code">Game code</label><input id="mp-code" autocomplete="off" maxlength="12" minlength="4" pattern="[A-Za-z0-9]{4,12}" required><button class="mp-submit" type="submit">Create room</button></form><section hidden><label for="mp-link">Invite link</label><input id="mp-link" readonly><div class="mp-share"><button class="mp-copy">Copy link</button><strong class="mp-code-display"></strong></div><p class="mp-note">Share the link and code. Keep this tab open while you play.</p></section><button class="mp-leave" hidden>Leave room</button>';
 document.body.append(dialog);const q=s=>dialog.querySelector(s),form=q('form'),code=q('#mp-code'),share=q('section'),message=q('.mp-message'),submit=q('.mp-submit');
 code.value=String(crypto.getRandomValues(new Uint32Array(1))[0]%900000+100000);
 function tell(text){message.textContent=text}
 let noticeTimer=null;
 function notice(text){clearTimeout(noticeTimer);status.textContent=text;status.hidden=false;noticeTimer=setTimeout(()=>status.hidden=true,2500)}
 function open(){hooks.clearInput();if(!dialog.open)dialog.showModal();q('.mp-close').focus()}
 function send(data){if(shouldSkipRealtime(data.type,connection))return;if(connection?.open)try{connection.send(data)}catch{lost()}}
 function stop(){attempt++;clearTimeout(timer);joined=false;connection?.close();connection=null;peer?.destroy();peer=null}
 function leave(){stop();location.href=location.pathname}
 function lost(){if(!joined)return;joined=false;const dropped=connection;connection=null;dropped?.close();hooks.disconnected(role);if(role==='host'){connection=null;tell('Your friend left · invite someone again')}else{tell('Connection lost. Ask the host to keep their tab open, then rejoin.');form.hidden=false;submit.disabled=false;submit.textContent='Rejoin';open()}}
 function wire(conn,isHost,run){
  let approved=false;const deadline=setTimeout(()=>{if(!approved)conn.close()},15000);
  conn.on('open',()=>{if(!isHost)conn.send({type:'hello',version:SESSION_VERSION,code:roomCode})});
  conn.on('data',data=>{
   if(run!==attempt||!data||typeof data!=='object'||(approved&&conn!==connection))return;
   if(!approved){
    if(isHost){if(data.type!=='hello')return;if(data.version!==SESSION_VERSION||data.code!==roomCode){conn.send({type:'reject',reason:data.version!==SESSION_VERSION?'Refresh the game so both players use the same version.':'That game code is incorrect.'});setTimeout(()=>conn.close(),200);return}if(connection?.open){conn.send({type:'reject',reason:'This café already has two players.'});setTimeout(()=>conn.close(),200);return}approved=true;connection=conn;joined=true;lastMessage=performance.now();clearTimeout(deadline);hooks.connected('host');conn.send({type:'welcome',version:SESSION_VERSION});send({type:'snapshot',state:hooks.snapshot()});tell('2 / 2 players · room open');return}
    if(data.type==='reject'){clearTimeout(deadline);clearTimeout(timer);tell(data.reason);submit.disabled=false;conn.close();return}
    if(data.type!=='welcome')return;approved=true;joined=true;clearTimeout(timer);clearTimeout(deadline);lastMessage=performance.now();form.hidden=true;dialog.close();hooks.connected('guest');tell('2 / 2 players');return;
   }
   lastMessage=performance.now();if(data.type==='ping'){conn.send({type:'pong'});return}if(data.type==='pong')return;
   if(isHost&&['pose','action','station','planning'].includes(data.type))hooks.message(data);
   if(!isHost&&['snapshot','open-station','notice'].includes(data.type))hooks.message(data);
  });
  conn.on('close',()=>{clearTimeout(deadline);if(connection===conn)lost()});conn.on('error',()=>{clearTimeout(deadline);if(connection===conn)lost()});
 }
 async function connect(isHost){
  const nextCode=code.value.trim().toUpperCase();if(!validCode(nextCode)){tell('Use 4–12 letters or numbers for your code.');return}
  stop();const run=attempt;roomCode=nextCode;role=isHost?'host':'guest';hooks.preparing(role);submit.disabled=true;tell(isHost?'Opening your café…':'Joining the café…');q('.mp-leave').hidden=false;
  try{await peerLibrary();if(run!==attempt)return;peer=new window.Peer('mao-'+crypto.randomUUID(),{debug:0});
   timer=setTimeout(()=>{if(run!==attempt)return;tell('Could not connect. Try again, or try another network.');form.hidden=false;share.hidden=true;submit.disabled=false;peer?.destroy()},25000);
   peer.on('open',id=>{if(run!==attempt)return;if(isHost){roomID=id;clearTimeout(timer);form.hidden=true;share.hidden=false;q('#mp-link').value=new URL('?room='+id,location.href).href;q('.mp-code-display').textContent=roomCode;tell('1 / 2 players · waiting for your friend');submit.disabled=false}else{connection=peer.connect(invite,{reliable:true,serialization:'json'});wire(connection,false,run)}});
   peer.on('connection',conn=>{if(role!=='host'){conn.close();return}wire(conn,true,run)});
   peer.on('error',error=>{if(run!==attempt)return;clearTimeout(timer);if(joined&&error.type==='network')return;tell(error.type==='peer-unavailable'?'This room is closed. Ask your friend for a new invite.':'Could not connect. Try again, or try another network.');if(!joined){form.hidden=false;share.hidden=true}submit.disabled=false});
   peer.on('disconnected',()=>{if(peer&&!peer.destroyed)peer.reconnect()});
  }catch(error){tell(error.message);submit.disabled=false}
 }
 form.onsubmit=e=>{e.preventDefault();connect(!invite)};
 button.onclick=open;q('.mp-close').onclick=()=>dialog.close();q('.mp-leave').onclick=leave;
 q('.mp-copy').onclick=async()=>{try{await navigator.clipboard.writeText(q('#mp-link').value);q('.mp-copy').textContent='Copied';setTimeout(()=>q('.mp-copy').textContent='Copy link',1600)}catch{q('#mp-link').select();tell('Copy the selected link and share your code separately.')}};
 dialog.addEventListener('close',()=>{hooks.clearInput();hooks.focus()});
 if(invite){role='guest';code.value='';submit.textContent='Join café';q('h2').textContent='Join your friend';message.textContent='Enter the game code from your friend, then customise your cat.';q('.mp-leave').hidden=false}
 const heartbeat=setInterval(()=>{if(!joined)return;if(performance.now()-lastMessage>15000){connection?.close();lost();return}send({type:'ping'})},3000);
 window.addEventListener('pagehide',()=>{clearInterval(heartbeat);clearTimeout(noticeTimer);stop()});
 return{get role(){return role},get connected(){return joined},get active(){return dialog.open},get invited(){return !!invite},get room(){return roomID},send,open,notice,initialise(){if(invite){hooks.preparing('guest');open()}}};
}
