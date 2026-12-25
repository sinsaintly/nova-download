// The living Eclipse. One set of motion, painted fresh for each place it appears, so nothing is ever cut out of a bigger picture.
const canvas=$('art'),bigC=canvas.getContext('2d'),pi=Math.PI,tau=pi*2,{sin,cos,exp,pow}=Math
let c=bigC,raf,prev=0,t=1.7,hx=0,hy=0,mx=0,my=0,hover=0,hoverGoal=0,kick=0,loud=0,spin=0,done=0,phaseRot=0,seed=9829,palette=rgb(pref.color),tint=0,tintTo=[255,255,255]
let random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
const stars=Array.from({length:260},()=>[random()*1040-20,random()*325+45,random()*1.25+.28,random()*tau,random()*1.25+.3])
const specs=Array.from({length:510},()=>[random()*tau,random(),random(),random()*tau])
function dot(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
// The same dot when there are hundreds: the color stays set and only its strength changes.
function speck(x,y,r,color,a){if(a<=0)return;c.fillStyle=color;c.globalAlpha=a<1?a:1;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
// The waves around the orb all go round the same circle, so its sines are worked out once.
const rounds=new Map();function round(parts){let R=rounds.get(parts);if(!R){R=[1,2,3,6,8].map(n=>[sin,cos].map(f=>Float64Array.from({length:parts+1},(_,k)=>f(n*k/parts*tau))));rounds.set(parts,R)}return R}
function shine(x,y,r,v,a){let q=c.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,rgba(v,a));q.addColorStop(.43,rgba(v,.29*a));q.addColorStop(1,rgba(v,0));c.fillStyle=q;c.fillRect(x-r,y-r,r*2,r*2)}
const rgba=(arr,a)=>'rgba('+arr+','+Math.max(0,Math.min(1,a))+')'
const mix=(v,u,r)=>v.map((a,i)=>Math.round(a+(u[i]-a)*r))
const light=[255,248,244]
function stroke(col,w){c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function star(x,y,size,hue,a){
 shine(x,y,9*size,hue,a*.62);dot(x,y,size,rgba(light,a))
 c.beginPath();c.moveTo(x-size*4,y);c.lineTo(x+size*4,y);c.moveTo(x,y-size*4);c.lineTo(x,y+size*4);stroke(rgba(light,.58*a),.55)
}
// Where the pointer is, measured from the middle of an orb in the orb's own units.
function point(dx,dy){mx=Math.max(-1,Math.min(1,dx/270));my=Math.max(-1,Math.min(1,dy/190));hoverGoal=Math.max(0,1-(Math.hypot(dx,dy)-94)/118)}
F.addEventListener('pointermove',e=>{
 const v=dockView?smallView:pageIndex<0?bigView:null;if(!v||dockView&&!dv('react'))return
 const r=(dockView?mini:canvas).getBoundingClientRect(),k=v.w/Math.max(1,r.width);point((e.clientX-r.left)*k-v.x,(e.clientY-r.top)*k-v.y)
})
F.addEventListener('pointerleave',()=>{mx=my=hoverGoal=0})
const cmdBox=document.querySelector('.command'),eqMain=[...$('eq').children],eqDock=[...$('dockWave').children]
// Each thing Nova can be doing moves in its own way: how loud, how fast it turns, and a touch of color.
const moods={idle:{},background:{spin:.12},listening:{loud:1},understanding:{loud:.35,spin:.35},thinking:{spin:.6},executing:{spin:1},waiting:{spin:.08,tint:.62,to:[255,196,107]},paused:{tint:.3,to:[150,150,165]},takeover:{tint:.55,to:[125,180,255]},success:{done:1,tint:.3,to:[107,231,177]},error:{tint:.66,to:[255,91,105]},stopped:{tint:.3,to:[150,150,165]},speaking:{loud:.85,spin:.22},recording:{tint:.45,to:[255,91,105]}}
function step(dt){
 const live=moving(),pace=live?dt*pref.speed/100*(docked?dv('speed')/100:1):0,mood=pref.react?moods[moodNow()]||{}:moods.idle,A=1-exp(-dt*6),B=1-exp(-dt*9)
 if(live){
 hx+=(mx*(pref.follow?1:0)-hx)*A;hy+=(my*(pref.follow?1:0)-hy)*A;hover+=(hoverGoal-hover)*A
 kick+=(keyHit-kick)*B;keyHit*=exp(-dt*6)
 loud+=((mood.loud||0)-loud)*A;spin+=((mood.spin||0)-spin)*A;done+=((mood.done||0)-done)*A;tint+=((mood.tint||0)-tint)*A;if(mood.to)tintTo=mood.to
 const slow=paused?.16:1;t+=slow*pace*(1+spin*1.9+hover*.4);phaseRot+=slow*pace*(.79+2.7*spin+1.2*loud);shake+=((pref.react&&moodNow()==='error'?Math.max(0,1-phaseTime/1.1):0)-shake)*B
 palette=palette.map((u,i)=>u+(rgb(shade())[i]-u)*A)
 }else if(!live){hx=hy=hover=kick=loud=spin=keyHit=0;done=mood.done||0;tint=mood.tint||0;if(mood.to)tintTo=mood.to;palette=rgb(shade())}
 const amp=loud*beatNow()
 if(pageIndex<0&&!dockView)cmdBox.style.setProperty('--a',(phaseRot*87)+'deg')
 for(const list of dockView?[eqDock]:dockOn()?[eqMain,eqDock]:[eqMain])list.forEach((el,i)=>el.style.transform='scaleY('+(.23+(.41+.27*amp+.22*kick)*(.5+.5*sin(i*1.8+t*(loud>0?11:5))))+')')
}
let shake=0,cost=0,eco=false
const beatNow=()=>heard===null?.5+.24*sin(t*8)+.17*sin(t*11.5)+.09*sin(16*t):heard
// v says where and how big: canvas, size in orb units, middle, and for the dock how far light may reach.
function paint_(v){
 c=v.c;const small=!!v.small,live=moving(),far=v.far||1e9,rings=v.rings===undefined?pref.rings:v.rings&&pref.rings
 const mode=pref.mode,beat=beatNow(),amp=loud*beat
 const base=mix(palette,tintTo,tint),warm=mix(base,light,.25),hot=mix(base,light,.72),g=pref.glow*.01*(v.glow===undefined?1:v.glow),red=base[0]>base[2]+50&&base[0]>base[1]+75
 const neutral=Math.max(...base)-Math.min(...base)<22;const other=neutral?[180,198,241]:red?[255,108,61]:mix(base,[132,125,255],.46)
 const reach=1+hover*.067+kick*.05+amp*.159-spin*.16+done*.04+(live?.027*sin(t*2.6):0)
 let X=v.x+hx*(small?8:23)+shake*sin(phaseTime*46)*(small?5:7),Y=v.y+hy*(small?5:11)+(live?sin(t*1.73)*(small?2:5):0)
 c.setTransform(v.s,0,0,v.s,0,0);c.clearRect(0,0,v.w,v.h);c.globalCompositeOperation='lighter'
 if(!small){
 c.save();c.translate(X,Y);c.scale(1.84,.78);shine(0,0,245,base,g*(.14+.09*hover+.13*amp));c.restore()
 const hotC=rgba(hot,1),baseC=rgba(base,1)
 for(let j=0;j<stars.length*pref.stars/100;j++){
 const q=stars[j],s=q[2],r=q[3],speed=q[4];let x=q[0],y=q[1];x=x*v.w/1000;y+=v.y-213;x+=sin(t*speed*.53+r)*14+hx*s*12;y+=cos(t*.75*speed+r)*9+hy*s*9
 let glow=(.54+.4*sin(t*speed*1.8+r))*(1-Math.min(1,Math.abs(y-v.y)/169))*(.4+.6*s/1.5)
 if(j%14===0){c.globalAlpha=1;star(x,y,s*1.15,warm,glow)}else speck(x,y,s*.69,j%4===0?hotC:baseC,glow*.95)
 }c.globalAlpha=1
 }else for(let j=0;j<34*(v.stars===undefined?1:v.stars)*pref.stars/100;j++){
 const [a0,p,q,r]=specs[(j*7)%specs.length],a=a0+t*.05*(p-.5),d=112+(far-126)*q,k=(.34+.4*sin(t*(1+p*2)+r))*(1-pow(q,3))
 if(k>0)dot(X+cos(a)*d,Y+sin(a)*d*.94,1.7+p*2.3,rgba(j%4===0?hot:base,k))
 }
 c.translate(X,Y)
 if(mode===1||loud>.015){
 const wide=small?Math.min(196,far-6):484,lift=small?.62:1
 for(let b=0;b<(small?6:15);b++){
 c.beginPath();for(let x=-wide;x<=wide;x+=4){
 let z=Math.abs(x)/(wide+1),env=sin(z*pi)**2
 let y=env*(sin(z*16-4*t+b*.197)*32+18*sin(t*2+z*28)+18*cos(b*.29+z*8))*(.46+amp+.35*(mode===1))*lift
 c.lineTo(x,y)}stroke(rgba(b===0?hot:base,(b===0?.8:.19)*Math.max(loud,mode===1?.77:0)),(b===0?1.1:.76)*(small?2.6:1))
 }}
 function orbit(front){
 if(!rings)return
 for(let k=0;k<2;k++){
 let wide=(small?(k===0?150:127):(k===0?208:175))*(1+hover*.09-.18*spin+.08*sin(.8*t+k)),depth=(small?(k===0?40:32):(k===0?44:37))+12*spin+6*cos(t*1.6+k),angle=-.32+.085*sin(t*.85)+hy*.12+k*(.18+.1*cos(.56*t))
 c.save();c.rotate(angle);let q0=front?0:pi,q1=front?pi:tau
 let gr=c.createLinearGradient(-wide,0,wide,0)
 gr.addColorStop(0,rgba(warm,k?.25:.54));gr.addColorStop(.3,rgba(base,.24));gr.addColorStop(.52,rgba(hot,k?.08:.29));gr.addColorStop(1,rgba(base,.56))
 c.beginPath();c.ellipse(0,0,wide,depth,0,q0,q1);stroke(gr,(k?.68:1)*(small?2.8:1))
 for(let j=0;j<(k?1:2);j++){
 let v=phaseRot*(k?-1.65:1.22)+.15+j*3.1+k*1.45
 if((sin(v)>=0)!==front)continue
 let x=wide*cos(v),y=depth*sin(v)
 for(let i=0;i<22;i++){let a=v-(k?-1:1)*i*.017;c.beginPath();c.moveTo(wide*cos(a),depth*sin(a));a-=(k?-1:1)*.02;c.lineTo(wide*cos(a),depth*sin(a));stroke(rgba(warm,.72*(1-i/22)),1.55*(1-i/24)*(small?2.6:1))}
 shine(x,y,19,base,.85*g);dot(x,y,(k?2.15:3.1)*(small?2.2:1),rgba(hot,.95));dot(x-.35,y-.55,small?3:1.4,'#fff')
 }c.restore()
 }}
 orbit(false);if(mode===2){let a=t*.69+.73;star(103*cos(a),103*sin(a),2.15,hot,.93);shine(106*cos(a),106*sin(a),small?34:44,base,g*.76);}
 if(done>.04||kick>.12&&phase!=='done'){let progress=phase==='done'?Math.min(phaseTime/1.48,1):1-kick;c.beginPath();c.arc(0,0,103+progress*47,0,tau);stroke(rgba(warm,(1-progress)*.62),1.35)
 if(phase==='done'&&pref.react&&progress<1){const o=1-pow(1-progress,3);for(let k=0;k<3;k++){const p=Math.max(0,o-k*.13);c.beginPath();c.arc(0,0,103+p*(small?46:128),0,tau);stroke(rgba(k?base:hot,(1-progress)*(.5-k*.13)),(3-k)*(1-progress)*(small?2:1)+.3)}
 for(let k=0;k<(small?18:70);k++){const[a,p,q]=specs[k*3],d=104+o*(28+(small?22:150)*p);dot(cos(a)*d,sin(a)*d*.92,(.6+1.6*q)*(1-progress)*(small?2:1),rgba(k%3?warm:light,(1-progress)*.85))}}}
 c.scale(reach,reach);if(mode===2){c.beginPath();c.arc(0,0,106,0,tau);stroke(rgba(hot,.13),.47)}
 shine(0,0,small?Math.min(166,far/reach):166,base,g*(neutral?.29:.52));let sphere=c.createRadialGradient(-14,-15,4,0,0,105)
 sphere.addColorStop(0,'#08080d');sphere.addColorStop(.56,rgba(base.map(x=>Math.round(x*.09+5)),.99));sphere.addColorStop(.81,rgba(base.map(x=>Math.round(x*.28)),.97));sphere.addColorStop(.94,rgba(base,.55));sphere.addColorStop(1,rgba(base,0))
 c.globalCompositeOperation='source-over';dot(0,0,105,sphere);c.globalCompositeOperation='lighter'
 c.rotate(.35*sin(t*.79)+hx*.36+phaseRot*.22)
 for(let j=0;j<3;j++){
 const a=t*1.24+j*tau/3
 shine(cos(a)*86,sin(a)*86,44+13*beat,j===1?other:base,g*(.52+amp*.45))
 }
 const count=small?(mode===2?9:12):mode===2?21:29,parts=small?72:132,heavy=small?2.3:1,[[s1,c1],[s2,c2],[s3,c3],[s6,c6],[s8,c8]]=round(parts)
 for(let j=0;j<3;j++){
 let grad=c.createLinearGradient(-100,-40,100,48)
 grad.addColorStop(0,rgba(j?warm:base,1));grad.addColorStop(.42,rgba(base,1));grad.addColorStop(.77,rgba(j===0?other:warm,1));grad.addColorStop(1,rgba(hot,1))
 // r=96+7sin(3q+a)+5.6cos(2q+u)+3.5sin(6q+w)+10amp sin(8q+e); x=r cos q; y=r sin q(.32+.64f)+22(.95-f)sin(2q+h)+8(1-f)sin(3q+z)
 const e=t*5+j,es=amp*10*sin(e),ec=amp*10*cos(e),h=j-t*1.9,hs=22*sin(h),hc=22*cos(h)
 for(let i=0;i<count;i++){
 const f=i/(count-1),a=t*1.6+j*2.13+f*1.95,u=j*2+f*1.9-t*1.87,w=t*2.6+f*3,z=t*1.85+a*.65,tall=.32+.64*f
 const as=7*sin(a),ac=7*cos(a),us=5.6*sin(u),uc=5.6*cos(u),ws=3.5*sin(w),wc=3.5*cos(w),ps=(.95-f)*hs,pc=(.95-f)*hc,zs=8*(1-f)*sin(z),zc=8*(1-f)*cos(z)
 c.beginPath()
 for(let k=0;k<=parts;k++){
 const r=96+s3[k]*ac+c3[k]*as+c2[k]*uc-s2[k]*us+s6[k]*wc+c6[k]*ws+s8[k]*ec+c8[k]*es,x=r*c1[k],y=r*s1[k]*tall+s2[k]*pc+c2[k]*ps+s3[k]*zc+c3[k]*zs
 if(k===0)c.moveTo(x,y);else c.lineTo(x,y)}
 c.closePath();c.globalAlpha=(.104+.23*f**3)*(mode===2?.43:1)*(neutral?.79:1)*(small?1.35:1)
 if(i===count-1)c.globalAlpha=.94
 stroke(grad,(i===count-1?1.32:.8)*heavy)
 }c.globalAlpha=1;c.rotate(1.1+sin(.64*t)*.24)
 }
 if(mode===2||spin>.03){
 const warmC=rgba(warm,1),lightC=rgba(light,1),seen=Math.max(spin,mode===2?1:0)
 for(let j=0;j<specs.length;j+=small?6:1){const S=specs[j],ang=S[0],p=S[1],r=S[2],b=S[3],q=ang+t*(.4+p*.6),x=cos(q)*103+r*6,y=sin(q)*105*cos(p*3+t*.8)+4*sin(b+t*2)
 speck(x,y,(.4+r*1.05)*(small?2.2:1),j%4?warmC:lightC,(.46+.4*sin(t+b))*seen)}c.globalAlpha=1
 }
 c.setTransform(v.s,0,0,v.s,X*v.s,Y*v.s);orbit(true)
 if(done>.02){
 c.globalAlpha=done;c.globalCompositeOperation='source-over';dot(0,0,32,'#0d0a11aa');c.beginPath();c.moveTo(-14,0);c.lineTo(-4,10);c.lineTo(15,-11);c.lineCap='round';c.lineJoin='round';stroke('#fff',3.7);c.globalAlpha=1;c.lineCap='butt';c.lineJoin='miter'
 }
 c.globalCompositeOperation='source-over'
 // In the dock every bit of light has faded out before the edge of its canvas, whatever the settings.
 if(small){c.setTransform(v.s,0,0,v.s,0,0);const fade=c.createRadialGradient(v.x,v.y,far*.8,v.x,v.y,far);fade.addColorStop(0,'#000');fade.addColorStop(1,'#0000');c.globalCompositeOperation='destination-in';c.fillStyle=fade;c.fillRect(0,0,v.w,v.h);c.globalCompositeOperation='source-over'}
}
const bigView={c:bigC,w:1000,h:444,x:500,y:213,s:1.5}
const moving=()=>pref.motion&&!(docked&&dv('calm'))
function paintAll(){if(pageIndex<0&&!dockView)paint_(bigView);if(dockOn())paint_(smallView)}
function loop(ms){
 raf=0;if(document.hidden||window.manual)return
 const dt=prev?Math.min(.085,(ms-prev)/1000):.017
 if(!prev||dt>=(dockView||eco||lowDraw()?1/32:1/64)){prev=ms;if(task&&!paused)phaseTime+=dt;step(dt);const at=performance.now();paintAll();cost+=(performance.now()-at-cost)*.05;if(pref.quality!=='Automatic')eco=false;else if(cost>9)eco=true;else if(cost<4)eco=false}
 if(!raf&&(moving()&&(pageIndex<0&&!dockView||dockOn())||task&&dt<1&&(dockOn()||pageIndex<0)))raf=requestAnimationFrame(loop)
}
function refresh(){if(window.manual)return;if(!raf){prev=0;raf=requestAnimationFrame(loop)}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()})
