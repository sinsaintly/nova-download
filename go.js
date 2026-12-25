// The three orbs of the page: the big one at the top, the one in the small dock and the one to play with. Only those in sight are drawn.
const playArt=$('playArt'),dockArt=$('dockArt')
const views=[{el:F,v:bigView},{el:dockArt,v:{c:dockArt.getContext('2d'),w:320,h:320,x:160,y:160,s:.6,small:true,far:156,rings:true,stars:1,glow:1}},{el:playArt.parentElement,v:{c:playArt.getContext('2d'),w:620,h:444,x:310,y:216,s:1.5}}]
dockArt.width=dockArt.height=192
paintAll=function(){for(const a of views)if(a.on)paint_(a.v)}
function size(cv,box,v,tall){const w=box.clientWidth,h=box.clientHeight,z=h/tall;v.w=w/z;v.h=tall;v.x=w/z/2;v.y=tall/2+4;v.s=Math.min(2,Math.max(1,z*devicePixelRatio));cv.width=Math.round(v.w*v.s);cv.height=Math.round(tall*v.s);cv.style.height=h+'px'}
function fit(){size(canvas,F,bigView,408);size(playArt,playArt.parentElement,views[2].v,430);still()}
// Without movement each orb is drawn once, again whenever something about it changes.
function still(){if(pref.motion)refresh();else{step(0);paintAll()}}
function feel(m){if(mood===m)return;mood=m;phaseTime=0;phase=m==='success'?'done':'idle';task=m==='success'||m==='error'?{}:null;still()}
const seen=new IntersectionObserver(l=>{for(const e of l)views.find(a=>a.el===e.target).on=e.isIntersecting;pageIndex=views.some(a=>a.on)?-1:0;if(pageIndex<0)still()});for(const a of views)seen.observe(a.el)
addEventListener('resize',fit);fit()

// ---- the orb to play with
const play=$('play'),pick=(row,b)=>{for(const x of row.querySelectorAll('button'))x.setAttribute('aria-pressed',x===b)}
playArt.parentElement.addEventListener('pointermove',e=>{const r=playArt.getBoundingClientRect(),k=views[2].v.w/r.width;point((e.clientX-r.left)*k-views[2].v.x,(e.clientY-r.top)*k-views[2].v.y)})
playArt.parentElement.addEventListener('pointerleave',()=>{mx=my=hoverGoal=0})
let own='idle'
play.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;pick(b.parentElement,b)
 if(d.color){pref.color=d.color;document.documentElement.style.setProperty('--ac',d.color);if(!pref.motion)palette=rgb(d.color)}
 if(d.mode)pref.mode=+d.mode
 if(d.mood){own=d.mood;mood='';feel(own)}
 still()})
const called=$('called');called.addEventListener('input',()=>{const n=called.value.trim().replace(/\s+/g,' ')||'Nova';for(const x of document.querySelectorAll('[data-name]'))x.textContent=n})

// ---- pictures from inside
const shots=$('shots');shots.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;pick(shots,b);for(const f of document.querySelectorAll('.shot'))f.hidden=f.id!==b.dataset.shot})

// ---- the privacy text is folded: a link to it opens it
const unfold=()=>{if(location.hash==='#privacy'){const d=$('privacy').closest('details');d.open=true;d.scrollIntoView()}};addEventListener('hashchange',unfold);unfold()
