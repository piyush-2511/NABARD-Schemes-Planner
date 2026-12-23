// Ask AI page. Talks to /api/chat on this site; the Gemini key never reaches the browser.
{
const $=i=>document.getElementById(i), KEY='nabard-chat', esc=s=>s.replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const START=['Which scheme should we apply for first?','What papers do we need for a TDF proposal?','Draft a one-page MEDP idea for mushroom training in Chatra','LEDP aur MEDP mein kya farak hai?'];
let log=[],busy=null;try{log=JSON.parse(localStorage.getItem(KEY))||[]}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(log.slice(-40)))}catch{}};
// Small, safe formatter: everything is escaped first, then bold, bullets and steps are added.
function fmt(t){let h='',list='';const end=()=>{if(list){h+=`</${list}>`;list=''}},b=s=>esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');
 for(const l of t.split('\n')){const u=l.match(/^\s*[-*•]\s+(.*)/),o=l.match(/^\s*(\d+)[.)]\s+(.*)/);
  if(u){if(list!=='ul'){end();h+='<ul>';list='ul'}h+=`<li>${b(u[1])}</li>`}else if(o){if(list!=='ol'){end();h+=`<ol start="${+o[1]}">`;list='ol'}h+=`<li>${b(o[2])}</li>`}
  else if(l.trim()){end();h+=`<p>${b(l.replace(/^#+\s*/,''))}</p>`}}end();return h}
const row=(m,i)=>m.role==='user'?`<div class="me">${esc(m.text)}</div>`:`<div class="ai${m.err?' err':''}">${m.text?fmt(m.text):'<p class="note">Thinking…</p>'}${m.text&&!m.err&&!(busy&&i===log.length-1)?`<button data-copy="${i}">Copy</button>`:''}</div>`;
function draw(){$('chat').innerHTML=log.map(row).join('')||`<p>Ask about any scheme, who can apply, the money, or how to write a proposal. You can write in English or Hindi.</p><div class="row">${START.map(q=>`<button data-q="${esc(q)}">${esc(q)}</button>`).join('')}</div>`;$('send').textContent=busy?'Stop':'Ask';$('clear').hidden=!log.length||!!busy}
const down=()=>{const l=$('chat').lastElementChild;l&&innerHeight-l.getBoundingClientRect().bottom<$('askf').offsetHeight+40&&scrollTo(0,document.body.scrollHeight)};
async function ask(q){q=q.trim();if(!q||busy)return;log=log.filter(m=>!m.err);if(log.at(-1)?.role==='user')log.pop();log.push({role:'user',text:q});const a={role:'model',text:''},sent=log.map(({role,text})=>({role,text}));log.push(a);busy=new AbortController();$('aq').value='';draw();$('chat').lastElementChild.scrollIntoView({block:'center'});
 let stop='';
 try{const r=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:sent}),signal:busy.signal});
  if(!r.ok){const e=await r.json().catch(()=>({}));if(e.login){save0(sent);location.href='/login';return}throw Error(e.error||'Something went wrong. Try again.')}
  const rd=r.body.pipeThrough(new TextDecoderStream()).getReader();let buf='';
  for(;;){const{done,value}=await rd.read();buf+=done?'\n':value;const ls=buf.split(/\r?\n/);buf=ls.pop();
   for(const l of ls){if(!l.startsWith('data:'))continue;let j;try{j=JSON.parse(l.slice(5))}catch{continue}const c=j.candidates?.[0];for(const p of c?.content?.parts||[])if(p.text&&!p.thought)a.text+=p.text;if(c?.finishReason)stop=c.finishReason;if(j.promptFeedback?.blockReason)stop='SAFETY';if(j.error)throw Error('Gemini stopped in the middle. Try again.')}
   if(a.text){$('chat').lastElementChild.innerHTML=fmt(a.text);down()}if(done)break}
  if(!a.text)throw Error(stop==='SAFETY'?'Gemini would not answer that. Try asking in another way.':'Gemini sent an empty answer. Try again.');
  if(stop==='MAX_TOKENS')a.text+='\n\n**The answer was cut short.** Ask "continue" to get the rest.'
 }catch(e){if(e.name==='AbortError'){if(!a.text)log.splice(-2)}else{const m=e instanceof TypeError?'No connection to the site. Check your internet and try again.':e.message;if(a.text)a.text+=`\n\n**${m}**`;else{a.text=m;a.err=1;$('aq').value=q}}}
 busy=null;save();draw();down()}
const save0=s=>{log=s.slice(0,-1);save()};
window.askAI=q=>{location.hash='ask-ai';setTimeout(()=>{$('aq').value=q;$('aq').focus()},50)};
$('askf').onsubmit=e=>{e.preventDefault();busy?busy.abort():ask($('aq').value)};
$('aq').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&matchMedia('(pointer:fine)').matches){e.preventDefault();ask(e.target.value)}};
$('chat').onclick=async e=>{const t=e.target;if(t.dataset.q)ask(t.dataset.q);if(t.dataset.copy)try{await navigator.clipboard.writeText(log[t.dataset.copy].text.replace(/\*\*/g,''));t.textContent='Copied'}catch{t.textContent='Could not copy'}};
$('clear').onclick=()=>{log=[];save();draw()};
draw();
// Opened as plain files (double-click or Live Server)? Then there is no login or AI, so say so.
(async()=>{let ok=false;try{ok=((await fetch('/api/chat')).headers.get('content-type')||'').includes('json')}catch{}
 if(ok)return;$('out').hidden=true;$('noserver').hidden=false;$('send').disabled=true;document.querySelectorAll('#chat [data-q]').forEach(b=>b.disabled=true)})();
}
