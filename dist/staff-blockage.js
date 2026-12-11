// A cup-specific visual keeps the missing object recognizable at a glance.
export function renderStaffBlockage(bubble,person){
 const reason=person.blocked??'',cup=/^(Cannot|Can't) reach (the )?cup/.test(reason);
 if(bubble.dataset.reason===reason)return;
 bubble.dataset.reason=reason;
 bubble.classList.toggle('needs-cup',cup);
 if(cup){
  bubble.innerHTML='<span class="blocked-cup-art" aria-hidden="true"><svg viewBox="0 0 64 64"><path d="M43 25h7c13 0 13 20 0 20h-7" fill="none" stroke="#688c88" stroke-width="5"/><path d="M9 22h35v26c0 13-35 13-35 0Z" fill="#e9f4ef" stroke="#688c88" stroke-width="3"/><ellipse cx="26.5" cy="22" rx="17.5" ry="6" fill="#fffaf0" stroke="#688c88" stroke-width="3"/></svg><b>?</b></span><span class="blocked-cup-label"></span>';
  bubble.querySelector('.blocked-cup-label').textContent=reason;
 }else bubble.textContent=reason;
 bubble.title=reason;
}
