// A small desktop with two monitors, where Nova carries out orders. It is a drawing: nothing here touches the visitor's PC. The dock, its orb and the cursor look and behave like Nova's own.
{
const stage=$('stage'),box=stage.parentElement,win=n=>$('w-'+n),dockEl=$('dk'),line=$('dkLine'),sub=$('dkSub'),cur=$('cur'),tag=$('curTag'),trail=$('trail'),ring=$('ring'),row=$('orders'),hold=$('hold')
const wide={W:1120,H:550,A:[0,0,400,550],B:[420,0,700,550]},tall={W:440,H:800,A:[0,0,440,270],B:[0,290,440,510]};let L=wide
// Where each window lies: monitor, place in it, size. The second set is for phones.
const spots={browser:{wide:['B',30,34,440,330],tall:['B',18,26,330,250]},chat:{wide:['B',430,140,240,270],tall:['B',196,150,226,220]},music:{wide:['B',300,40,300,190],tall:['B',120,60,280,176]},calendar:{wide:['A',50,290,300,206],tall:['A',0,0,300,206]},musicA:{wide:['A',50,54,300,190],tall:['A',80,48,280,176]},notes:{wide:['B',120,110,360,270],tall:['B',50,90,320,240]}}
const at=n=>{const[m,x,y,w,h]=spots[n][L===wide?'wide':'tall'],o=L[m];return{x:o[0]+x,y:o[1]+y,w,h}}
const put=(el,p)=>{el.style.transform='translate('+p.x+'px,'+p.y+'px)';el.style.width=p.w+'px';el.style.height=p.h+'px'}
let run=0,scene=0,held=!pref.motion,near=false,state={},c={x:0,y:0},history=[]
const ease=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2
class Over extends Error{}
const quick=()=>!pref.motion
// Everything waits through these two, so choosing another order stops the one before at once.
const pause=(my,ms)=>new Promise((y,n)=>setTimeout(()=>my===run?y():n(new Over),quick()?0:ms))
const tween=(my,ms,f)=>new Promise((y,n)=>{if(quick()){f(1);return my===run?y():n(new Over)}let a=0;const go=t=>{if(my!==run)return n(new Over);a=a||t;const k=Math.min(1,(t-a)/ms);f(ease(k));k<1?requestAnimationFrame(go):y()};requestAnimationFrame(go)})
function dockSay(m,a,b,side){dockEl.dataset.m=m;line.textContent=a;sub.textContent=b||'';sub.hidden=!b;$('dkWave').hidden=m!=='idle'&&m!=='listening';$('dkStop').hidden=!/understanding|executing/.test(m);$('dkTick').hidden=m!=='success';$('dkCount').hidden=!state.timer;feel(m)}
function seat(){const b=L.B;dockEl.style.left=b[0]+b[2]/2+'px';dockEl.style.top=b[1]+b[3]-84+'px'}
function move(x,y){c={x,y};cur.style.transform='translate('+x+'px,'+y+'px)';history.push(x+','+y);if(history.length>16)history.shift();trail.setAttribute('points',history.join(' '))}
async function glide(my,x,y,ms){const a={...c},bend=(x-a.x)*.16;cur.style.opacity=1;await tween(my,ms||900,k=>{const s=Math.sin(k*Math.PI);move(a.x+(x-a.x)*k-s*bend*.3,a.y+(y-a.y)*k-s*Math.abs(bend))});history=[];trail.setAttribute('points','')}
async function click(my){tag.textContent=called.value.trim()||'Nova';tag.textContent+=' · Clicking';ring.style.transform='translate('+c.x+'px,'+c.y+'px)';ring.classList.remove('go');ring.getBoundingClientRect();ring.classList.add('go');await pause(my,340)}
const doing=t=>{tag.textContent=(called.value.trim()||'Nova')+' · '+t}
const show=(n,on)=>win(n).classList.toggle('off',!on),top=n=>{for(const w of stage.querySelectorAll('.w'))w.classList.toggle('top',w===win(n))}
function volume(v){state.vol=v;$('vol').style.width=v+'%';$('volN').textContent=Math.round(v)}
// How things stand before order n, so any of them can be picked at any time.
function before(n){state={timer:n>4};for(const x of['calendar','browser','chat','music'])put(win(x),at(x));put(win('music'),at(n>1?'musicA':'music'));put(win('notes'),at('notes'));show('browser',1);show('music',1);show('chat',n<4);show('notes',n>0);$('typed').textContent=n>0?list:'';volume(n>2?30:80);top(n>0?'notes':'music');cur.style.opacity=0;history=[];trail.setAttribute('points','');const b=L.B;c={x:b[0]+b[2]*.5,y:b[1]+b[3]-120}}
const list='Shopping list\n\nMilk\nEggs\nCoffee\nBread',clock=()=>new Date(Date.now()+12e5).toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'})
const orders=[
 {say:'Open Notes and write a shopping list',async go(my){dockSay('executing','Opening Notes',this.say);await pause(my,500);show('notes',1);top('notes');await pause(my,500);const p=at('notes');await glide(my,p.x+70,p.y+74);await click(my);doing('Typing');dockSay('executing','Typing in Notes',this.say);if(quick())$('typed').textContent=list;else for(let i=1;i<=list.length;i++){$('typed').textContent=list.slice(0,i);await pause(my,42)}return'Notes is open with your list'}},
 {say:'Move Music to my other monitor',async go(my){dockSay('executing','Moving Music',this.say);const a=at('music'),b=at('musicA');top('music');await glide(my,a.x+120,a.y+16,700);doing('Moving');await tween(my,1300,k=>{const x=a.x+(b.x-a.x)*k,y=a.y+(b.y-a.y)*k;put(win('music'),{...b,x,y});move(x+120,y+16)});history=[];trail.setAttribute('points','');return'Music is on the other monitor'}},
 {say:'Turn Music down to 30',async go(my){dockSay('executing','Turning Music down',this.say);await pause(my,400);await tween(my,900,k=>volume(80-50*k));return'Music is at 30'}},
 {say:'Close Chat, but keep the rest open',async go(my){dockSay('executing','Closing Chat',this.say);const p=at('chat');top('chat');await glide(my,p.x+p.w-18,p.y+17);await click(my);show('chat',0);await pause(my,300);return'Chat is closed'}},
 {say:'Remind me in 20 minutes to stretch',async go(my){dockSay('executing','Setting a reminder',this.say);await pause(my,700);state.timer=true;return'I’ll remind you at '+clock()}}]
row.innerHTML=orders.map((o,i)=>'<button data-n="'+i+'" aria-pressed="false">“'+o.say+'”</button>').join('')
async function start(n){const my=++run;scene=n;pick(row,row.children[n]);before(n)
 try{const o=orders[n];dockSay('listening','Listening…',' ');await pause(my,500);const words=o.say.split(' ');if(!quick())for(let i=1;i<=words.length;i++){sub.textContent=words.slice(0,i).join(' ');await pause(my,190)}await pause(my,350)
  dockSay('understanding','Working out what you meant',o.say);await pause(my,750);const end=await o.go(my);await pause(my,250);cur.style.opacity=0;dockSay('success',end);await pause(my,2600);if(quick())return;dockSay('idle','Nova');await pause(my,900);if(!held)start((n+1)%orders.length)}catch(e){if(!(e instanceof Over))throw e}}
function stop(){run++;cur.style.opacity=0;state=state||{};dockSay('idle','Nova');feel(own)}
function room(){const l=box.clientWidth<700?tall:wide,change=l!==L;L=l;stage.classList.toggle('tall',l===tall);stage.style.width=l.W+'px';stage.style.height=l.H+'px';const k=box.clientWidth/l.W;stage.style.transform='scale('+k+')';box.style.height=l.H*k+'px';for(const m of['A','B']){const e=$('mon'+m).style,p=l[m];e.left=p[0]+'px';e.top=p[1]+'px';e.width=p[2]+'px';e.height=p[3]+'px'}seat();return change}
row.addEventListener('click',e=>{const b=e.target.closest('button');if(b)start(+b.dataset.n)})
const mark=()=>{hold.textContent=held?'Play all':'Stop';hold.setAttribute('aria-label',held?'Play all examples':'Stop the examples')};hold.addEventListener('click',()=>{held=!held;mark();held?stop():start(scene)});mark()
addEventListener('resize',()=>{if(room())start(scene)})
room();before(0);dockSay('idle','Nova')
// It plays while it is in sight and rests otherwise.
new IntersectionObserver(l=>{const on=l[0].isIntersecting;if(on===near)return;near=on;if(on&&!held)start(scene);else if(!on)stop()},{threshold:.35}).observe(box)
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else if(near&&!held)start(scene)})
}
