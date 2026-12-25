// What Nova's own orb (ui/orb.js, copied unchanged) expects around it, for a web page: no window and no settings, only something to look at.
const $=s=>document.getElementById(s)||{children:[],style:{},getContext:()=>null},F=$('sky')
const pref={color:'#ffffff',mode:2,speed:90,stars:100,glow:100,rings:true,follow:true,react:true,quality:'Automatic',motion:!matchMedia('(prefers-reduced-motion: reduce)').matches}
const rgb=v=>v.match(/[a-f0-9]{2}/gi).map(e=>parseInt(e,16)),shade=()=>pref.color,moodNow=()=>mood,lowDraw=()=>false,dockOn=()=>false,dv=()=>false
const dockView=false,docked=false,paused=false,heard=null,mini=null,smallView=null
let pageIndex=-1,phaseTime=0,keyHit=0,mood='idle',phase='idle',task=null
