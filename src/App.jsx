import { useState, useEffect, useRef, useCallback } from "react";
import * as Tone from "tone";

const S = {
  get: k => { try { const v = localStorage.getItem("tend-"+k); return v ? JSON.parse(v) : null; } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem("tend-"+k, JSON.stringify(v)); } catch {} },
};

const PLANTS = {
  walk:{name:"Fern",color:"#5B8C5A",flower:"#8FBC8B",cat:"movement",shape:"fern"},
  run:{name:"Oak",color:"#3A5F0B",flower:"#6B8E23",cat:"movement",shape:"tree"},
  exercise:{name:"Oak",color:"#3A5F0B",flower:"#6B8E23",cat:"movement",shape:"tree"},
  workout:{name:"Oak",color:"#3A5F0B",flower:"#6B8E23",cat:"movement",shape:"tree"},
  stretch:{name:"Sprout",color:"#7CB342",flower:"#AED581",cat:"movement",shape:"sprout"},
  yoga:{name:"Cherry Blossom",color:"#6B8E5A",flower:"#F48FB1",cat:"movement",shape:"blossom"},
  meditate:{name:"Lotus",color:"#5B8C5A",flower:"#CE93D8",cat:"stillness",shape:"lotus"},
  meditation:{name:"Lotus",color:"#5B8C5A",flower:"#CE93D8",cat:"stillness",shape:"lotus"},
  pray:{name:"Dove Tree",color:"#8B9E7A",flower:"#E8E0D0",cat:"spirit",shape:"blossom"},
  prayer:{name:"Dove Tree",color:"#8B9E7A",flower:"#E8E0D0",cat:"spirit",shape:"blossom"},
  journal:{name:"Sunflower",color:"#5B8C3A",flower:"#FFB300",cat:"reflection",shape:"sunflower"},
  write:{name:"Sunflower",color:"#5B8C3A",flower:"#FFB300",cat:"reflection",shape:"sunflower"},
  read:{name:"Sage",color:"#6B7E5A",flower:"#8D6E63",cat:"reflection",shape:"bush"},
  sleep:{name:"Moonflower",color:"#5B6E7A",flower:"#7986CB",cat:"rest",shape:"blossom"},
  rest:{name:"Moss",color:"#6B9E6B",flower:"#A5D6A7",cat:"rest",shape:"moss"},
  nap:{name:"Moss",color:"#6B9E6B",flower:"#A5D6A7",cat:"rest",shape:"moss"},
  nothing:{name:"Moss",color:"#6B9E6B",flower:"#A5D6A7",cat:"rest",shape:"moss"},
  relax:{name:"Moss",color:"#6B9E6B",flower:"#A5D6A7",cat:"rest",shape:"moss"},
  water:{name:"Rain Lily",color:"#5B8E7A",flower:"#4FC3F7",cat:"nourish",shape:"lily"},
  hydrate:{name:"Rain Lily",color:"#5B8E7A",flower:"#4FC3F7",cat:"nourish",shape:"lily"},
  cook:{name:"Pepper Plant",color:"#5B8C3A",flower:"#E53935",cat:"nourish",shape:"bush"},
  eat:{name:"Carrot Sprout",color:"#6B8E3A",flower:"#FF7043",cat:"nourish",shape:"sprout"},
  breathe:{name:"Dandelion",color:"#7B8E6A",flower:"#E0E0E0",cat:"stillness",shape:"dandelion"},
  breathwork:{name:"Dandelion",color:"#7B8E6A",flower:"#E0E0E0",cat:"stillness",shape:"dandelion"},
  friend:{name:"Rose",color:"#4B7E3A",flower:"#E91E63",cat:"connection",shape:"rose"},
  family:{name:"Rose",color:"#4B7E3A",flower:"#E91E63",cat:"connection",shape:"rose"},
  talk:{name:"Rose",color:"#4B7E3A",flower:"#E91E63",cat:"connection",shape:"rose"},
  call:{name:"Rose",color:"#4B7E3A",flower:"#E91E63",cat:"connection",shape:"rose"},
  hug:{name:"Rose",color:"#4B7E3A",flower:"#E91E63",cat:"connection",shape:"rose"},
  music:{name:"Bamboo",color:"#5B9E4A",flower:"#81C784",cat:"joy",shape:"bamboo"},
  sing:{name:"Bamboo",color:"#5B9E4A",flower:"#81C784",cat:"joy",shape:"bamboo"},
  dance:{name:"Hibiscus",color:"#5B7E4A",flower:"#F06292",cat:"joy",shape:"blossom"},
  cry:{name:"Willow",color:"#6B7E6A",flower:"#90A4AE",cat:"release",shape:"willow"},
  laugh:{name:"Daisy",color:"#6B9E4A",flower:"#FFF176",cat:"joy",shape:"daisy"},
  clean:{name:"Wheat",color:"#9E8E4A",flower:"#D4A056",cat:"nourish",shape:"grass"},
  nature:{name:"Pine",color:"#2E5E2E",flower:"#388E3C",cat:"movement",shape:"tree"},
  outside:{name:"Pine",color:"#2E5E2E",flower:"#388E3C",cat:"movement",shape:"tree"},
  sun:{name:"Marigold",color:"#5B8C3A",flower:"#FFB300",cat:"joy",shape:"sunflower"},
  create:{name:"Hibiscus",color:"#5B7E4A",flower:"#F06292",cat:"joy",shape:"blossom"},
  art:{name:"Painted Leaf",color:"#6B5E8A",flower:"#AB47BC",cat:"joy",shape:"blossom"},
  draw:{name:"Painted Leaf",color:"#6B5E8A",flower:"#AB47BC",cat:"joy",shape:"blossom"},
  gratitude:{name:"Cherry Blossom",color:"#6B8E5A",flower:"#F48FB1",cat:"spirit",shape:"blossom"},
  therapy:{name:"Old Oak",color:"#4B5E3A",flower:"#6D4C41",cat:"reflection",shape:"tree"},
  pet:{name:"Clover",color:"#4B8E4A",flower:"#66BB6A",cat:"connection",shape:"sprout"},
  dog:{name:"Clover",color:"#4B8E4A",flower:"#66BB6A",cat:"connection",shape:"sprout"},
  cat:{name:"Clover",color:"#4B8E4A",flower:"#66BB6A",cat:"connection",shape:"sprout"},
};
const DEF={name:"Seedling",color:"#5B9E5A",flower:"#81C784",cat:"other",shape:"sprout"};
function classify(t){const l=t.toLowerCase();for(const[k,p]of Object.entries(PLANTS)){if(l.includes(k))return p;}return DEF;}

const MOODS={calm:{w:["calm","peaceful","serene","quiet","relaxed"],c:"#90CAF9"},happy:{w:["happy","joy","excited","great","amazing","wonderful","good","fun","love"],c:"#FFF176"},tired:{w:["tired","exhausted","drained","sleepy"],c:"#B0BEC5"},anxious:{w:["anxious","worried","stress","nervous","overwhelm","tense"],c:"#CE93D8"},grateful:{w:["grateful","thankful","blessed","appreciate"],c:"#A5D6A7"},sad:{w:["sad","down","blue","lonely","miss","grief","hurt"],c:"#78909C"},energized:{w:["energized","alive","pumped","strong","motivated"],c:"#FFB74D"},loved:{w:["loved","warm","connected","close","tender"],c:"#F48FB1"}};
function detectMood(t){const l=t.toLowerCase();for(const[m,d]of Object.entries(MOODS)){if(d.w.some(w=>l.includes(w)))return m;}return null;}

function getSeason(){const m=new Date().getMonth();if(m>=2&&m<=4)return"spring";if(m>=5&&m<=7)return"summer";if(m>=8&&m<=10)return"autumn";return"winter";}
function getTimeOfDay(){const h=new Date().getHours();if(h>=5&&h<12)return"morning";if(h>=12&&h<17)return"afternoon";if(h>=17&&h<21)return"evening";return"night";}
function isNight(){const t=getTimeOfDay();return t==="night"||t==="evening";}
function fmtDate(d){return new Date(d).toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric"});}
function fmtTime(d){return new Date(d).toLocaleTimeString("en-US",{hour:"numeric",minute:"2-digit"});}
function monthKey(d){const dt=new Date(d);return dt.getFullYear()+"-"+String(dt.getMonth()+1).padStart(2,"0");}
function daysUntil(ds){return Math.max(0,Math.ceil((new Date(ds)-new Date())/864e5));}
function srand(seed){let s=seed;return()=>{s=(s*16807)%2147483647;return(s-1)/2147483646;};}

// ═══ CANVAS PLANT RENDERER ═══
function drawPlant(ctx,x,y,plant,growth,time,size,seed){
  const rng=srand(seed);const sway=Math.sin(time*0.8+seed)*3*growth;const h=(40+size*15)*growth;const sw=2+size*0.5;
  ctx.save();ctx.translate(x,y);const sh=plant.shape;
  // Stem
  if(sh!=="moss"){ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(sway*0.5,-h*0.5,sway,-h);ctx.strokeStyle=plant.color;ctx.lineWidth=sw;ctx.lineCap="round";ctx.globalAlpha=0.85;ctx.stroke();}
  // Leaves
  const lc=sh==="moss"?0:sh==="bamboo"?6:sh==="tree"?5:sh==="fern"?0:3;
  for(let i=0;i<lc;i++){const ly=-h*(0.25+rng()*0.55);const lx=sway*(ly/-h);const side=rng()>0.5?1:-1;const ll=(10+size*4)*growth;const ls=Math.sin(time*1.2+seed+i)*2;
    ctx.beginPath();ctx.moveTo(lx,ly);ctx.quadraticCurveTo(lx+side*ll*0.6+ls,ly-ll*0.3,lx+side*ll+ls,ly+2);ctx.quadraticCurveTo(lx+side*ll*0.4+ls,ly+ll*0.2,lx,ly);ctx.fillStyle=plant.color;ctx.globalAlpha=0.35+rng()*0.25;ctx.fill();}
  const tx=sway,ty=-h;ctx.globalAlpha=0.8;
  // Flower shapes
  if(sh==="rose"||sh==="blossom"||sh==="lily"){const pr=(8+size*3)*growth;for(let i=0;i<(sh==="rose"?7:5);i++){const a=(i/(sh==="rose"?7:5))*Math.PI*2+time*0.3;ctx.beginPath();ctx.ellipse(tx+Math.cos(a)*pr*0.4,ty+Math.sin(a)*pr*0.4,pr*0.6,pr*0.35,a,0,Math.PI*2);ctx.fillStyle=plant.flower;ctx.globalAlpha=0.45;ctx.fill();}ctx.beginPath();ctx.arc(tx,ty,pr*0.25,0,Math.PI*2);ctx.fillStyle="#FFF9C4";ctx.globalAlpha=0.7;ctx.fill();}
  else if(sh==="sunflower"){const pr=(10+size*3)*growth;for(let i=0;i<12;i++){const a=(i/12)*Math.PI*2;ctx.beginPath();ctx.ellipse(tx+Math.cos(a)*pr*0.5,ty+Math.sin(a)*pr*0.5,pr*0.4,pr*0.18,a,0,Math.PI*2);ctx.fillStyle=plant.flower;ctx.globalAlpha=0.55;ctx.fill();}ctx.beginPath();ctx.arc(tx,ty,pr*0.35,0,Math.PI*2);ctx.fillStyle="#5D4037";ctx.globalAlpha=0.7;ctx.fill();}
  else if(sh==="daisy"){const pr=(7+size*2.5)*growth;for(let i=0;i<8;i++){const a=(i/8)*Math.PI*2;ctx.beginPath();ctx.ellipse(tx+Math.cos(a)*pr*0.45,ty+Math.sin(a)*pr*0.45,pr*0.35,pr*0.15,a,0,Math.PI*2);ctx.fillStyle="#FFFFFF";ctx.globalAlpha=0.65;ctx.fill();}ctx.beginPath();ctx.arc(tx,ty,pr*0.25,0,Math.PI*2);ctx.fillStyle=plant.flower;ctx.globalAlpha=0.8;ctx.fill();}
  else if(sh==="dandelion"){const pr=(8+size*3)*growth;for(let i=0;i<16;i++){const a=(i/16)*Math.PI*2+Math.sin(time+i)*0.1;const len=pr*(0.6+rng()*0.4);ctx.beginPath();ctx.moveTo(tx,ty);ctx.lineTo(tx+Math.cos(a)*len,ty+Math.sin(a)*len);ctx.strokeStyle="#E0E0E0";ctx.lineWidth=0.8;ctx.globalAlpha=0.3;ctx.stroke();ctx.beginPath();ctx.arc(tx+Math.cos(a)*len,ty+Math.sin(a)*len,1.5,0,Math.PI*2);ctx.fillStyle="#FFF";ctx.globalAlpha=0.5;ctx.fill();}}
  else if(sh==="tree"){const cr=(14+size*5)*growth;for(let i=0;i<4;i++){const ox=(rng()-0.5)*cr*0.6,oy=(rng()-0.5)*cr*0.4;ctx.beginPath();ctx.arc(tx+ox,ty+oy-cr*0.2,cr*(0.5+rng()*0.3),0,Math.PI*2);ctx.fillStyle=plant.color;ctx.globalAlpha=0.25+rng()*0.15;ctx.fill();}ctx.beginPath();ctx.arc(tx-cr*0.15,ty-cr*0.35,cr*0.3,0,Math.PI*2);ctx.fillStyle=plant.flower;ctx.globalAlpha=0.15;ctx.fill();}
  else if(sh==="willow"){for(let i=0;i<(5+Math.floor(size));i++){const ba=(i/(5+Math.floor(size)))*Math.PI-Math.PI*0.1;const bl=(25+size*8)*growth;const bs=Math.sin(time*0.6+i*1.3)*5;ctx.beginPath();ctx.moveTo(tx,ty);ctx.quadraticCurveTo(tx+Math.cos(ba)*bl*0.5+bs,ty+bl*0.3,tx+Math.cos(ba)*bl*0.3+bs,ty+bl*0.7);ctx.strokeStyle=plant.color;ctx.lineWidth=1.2;ctx.globalAlpha=0.4;ctx.stroke();}}
  else if(sh==="bamboo"){for(let i=0;i<(3+Math.floor(size));i++){const sy2=-i*(h/(3+Math.floor(size)))*growth;const sx2=sway*(i/(3+Math.floor(size)));ctx.beginPath();ctx.arc(sx2,sy2,sw+1,0,Math.PI*2);ctx.fillStyle="#4CAF50";ctx.globalAlpha=0.3;ctx.fill();}}
  else if(sh==="lotus"){const pr=(10+size*3)*growth;for(let i=0;i<6;i++){const a=(i/6)*Math.PI*2+time*0.2;ctx.beginPath();ctx.ellipse(tx+Math.cos(a)*pr*0.35,ty+Math.sin(a)*pr*0.25,pr*0.45,pr*0.2,a*0.5,0,Math.PI*2);ctx.fillStyle=plant.flower;ctx.globalAlpha=0.35;ctx.fill();}ctx.beginPath();ctx.arc(tx,ty,pr*0.2,0,Math.PI*2);ctx.fillStyle="#FFF9C4";ctx.globalAlpha=0.6;ctx.fill();}
  else if(sh==="bush"){const cr=(10+size*4)*growth;for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(tx+(rng()-0.5)*cr*0.5,ty+(rng()-0.5)*cr*0.3,cr*(0.4+rng()*0.2),0,Math.PI*2);ctx.fillStyle=plant.color;ctx.globalAlpha=0.3;ctx.fill();}for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(tx+(rng()-0.5)*cr*0.4,ty+(rng()-0.5)*cr*0.3,2.5,0,Math.PI*2);ctx.fillStyle=plant.flower;ctx.globalAlpha=0.6;ctx.fill();}}
  else if(sh==="moss"){const cr=(12+size*4)*growth;for(let i=0;i<8;i++){ctx.beginPath();ctx.arc((rng()-0.5)*cr,(rng()-0.5)*cr*0.3-3,3+rng()*4,0,Math.PI*2);ctx.fillStyle=plant.flower;ctx.globalAlpha=0.25+rng()*0.2;ctx.fill();}}
  else if(sh==="grass"){for(let i=0;i<(5+Math.floor(size*2));i++){const bx=(rng()-0.5)*15;const bh2=(15+rng()*20)*growth;const bs2=Math.sin(time*1.5+i*0.8)*3;ctx.beginPath();ctx.moveTo(bx,0);ctx.quadraticCurveTo(bx+bs2,-bh2*0.5,bx+bs2*1.5,-bh2);ctx.strokeStyle=plant.color;ctx.lineWidth=1.5;ctx.globalAlpha=0.5+rng()*0.3;ctx.stroke();}}
  else if(sh==="fern"){for(let side=-1;side<=1;side+=2){for(let i=0;i<6;i++){const fy=-h*(0.2+i*0.12)*growth;const fx=sway*(-fy/h);const fl=(8+size*2)*growth*(1-i*0.1);const fs=Math.sin(time*1.1+i+seed)*1.5;ctx.beginPath();ctx.moveTo(fx,fy);ctx.quadraticCurveTo(fx+side*fl*0.6+fs,fy-3,fx+side*fl+fs,fy+1);ctx.strokeStyle=plant.color;ctx.lineWidth=1.2;ctx.globalAlpha=0.5;ctx.stroke();for(let j=0;j<3;j++){const t2=(j+1)/4;ctx.beginPath();ctx.ellipse(fx+side*fl*t2+fs*t2,fy-1*t2,3,1.5,side*0.5,0,Math.PI*2);ctx.fillStyle=plant.color;ctx.globalAlpha=0.3;ctx.fill();}}}}
  else{const ls2=(6+size*2)*growth;for(let side=-1;side<=1;side+=2){ctx.beginPath();ctx.moveTo(tx,ty+5);ctx.quadraticCurveTo(tx+side*ls2,ty-ls2*0.3,tx+side*ls2*0.7,ty-ls2);ctx.quadraticCurveTo(tx+side*ls2*0.2,ty-ls2*0.5,tx,ty+5);ctx.fillStyle=plant.color;ctx.globalAlpha=0.4;ctx.fill();}}
  ctx.restore();
}

// Particles
class Particle{constructor(x,y,c){this.x=x;this.y=y;this.c=c;this.vx=(Math.random()-0.5)*4;this.vy=-Math.random()*5-1;this.life=1;this.decay=0.01+Math.random()*0.02;this.size=2+Math.random()*4;}
update(){this.x+=this.vx;this.y+=this.vy;this.vy+=0.08;this.life-=this.decay;}
draw(ctx){ctx.beginPath();ctx.arc(this.x,this.y,this.size*this.life,0,Math.PI*2);ctx.fillStyle=this.c;ctx.globalAlpha=this.life*0.6;ctx.fill();ctx.globalAlpha=1;}}

// Garden Canvas
function GardenCanvas({entries,night,exportRef}){
  const canvasRef=useRef(null);const animRef=useRef(null);const particlesRef=useRef([]);const prevRef=useRef(0);const growRef=useRef({});
  const specMap={};entries.forEach(e=>{if(!specMap[e.plant.name])specMap[e.plant.name]={...e.plant,count:0,seed:0};specMap[e.plant.name].count++;specMap[e.plant.name].seed=e.plant.name.split("").reduce((a,c)=>a+c.charCodeAt(0),0);});
  const species=Object.values(specMap);
  const rng=srand(77);
  const positions=species.map((_,i)=>{const a=(i/Math.max(species.length,1))*Math.PI*2+rng()*0.6;const r=0.15+rng()*0.3;return{x:0.5+Math.cos(a)*r,y:0.55+Math.sin(a)*r*0.6};});

  useEffect(()=>{
    if(entries.length>prevRef.current&&entries.length>0){
      const last=entries[entries.length-1];const canvas=canvasRef.current;
      if(canvas){const idx=species.findIndex(s=>s.name===last.plant.name);
        if(idx>=0&&positions[idx]){const dpr=window.devicePixelRatio||1;const rect=canvas.getBoundingClientRect();const cx=positions[idx].x*rect.width;const cy=positions[idx].y*rect.height;
          for(let i=0;i<25;i++)particlesRef.current.push(new Particle(cx,cy,last.plant.flower));
          growRef.current[last.plant.name]=0;}}}
    prevRef.current=entries.length;
  },[entries.length]);

  useEffect(()=>{
    const canvas=canvasRef.current;if(!canvas)return;const ctx=canvas.getContext("2d");const dpr=window.devicePixelRatio||1;
    function resize(){const rect=canvas.getBoundingClientRect();canvas.width=rect.width*dpr;canvas.height=rect.height*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);}
    resize();window.addEventListener("resize",resize);let t0=performance.now();
    function render(){
      const w=canvas.width/dpr,h=canvas.height/dpr,time=(performance.now()-t0)/1000;
      ctx.clearRect(0,0,w,h);
      // Ground
      const grad=ctx.createRadialGradient(w*0.5,h*0.75,0,w*0.5,h*0.75,w*0.42);
      if(night){grad.addColorStop(0,"#3A3520");grad.addColorStop(0.7,"#2A2515");grad.addColorStop(1,"transparent");}
      else{grad.addColorStop(0,"#C8B888");grad.addColorStop(0.5,"#B8A878");grad.addColorStop(0.8,"#A89868");grad.addColorStop(1,"transparent");}
      ctx.save();ctx.scale(1,(h*0.2)/(w*0.42));ctx.translate(0,h*0.75*((w*0.42)/(h*0.2)-1));ctx.fillStyle=grad;ctx.fillRect(0,0,w,w);ctx.restore();
      // Ground dots
      const gr=srand(123);ctx.globalAlpha=night?0.08:0.12;
      for(let i=0;i<20;i++){ctx.beginPath();ctx.arc(w*(0.15+gr()*0.7),h*(0.6+gr()*0.25),1+gr()*2,0,Math.PI*2);ctx.fillStyle=night?"#5A5030":"#9A8A5A";ctx.fill();}ctx.globalAlpha=1;
      // Plants
      species.forEach((sp,i)=>{if(!positions[i])return;
        if(growRef.current[sp.name]===undefined)growRef.current[sp.name]=1;
        growRef.current[sp.name]=Math.min(1,growRef.current[sp.name]+0.02);
        drawPlant(ctx,positions[i].x*w,positions[i].y*h,sp,growRef.current[sp.name],time,Math.min(sp.count,7),sp.seed);});
      // Particles
      particlesRef.current=particlesRef.current.filter(p=>p.life>0);particlesRef.current.forEach(p=>{p.update();p.draw(ctx);});
      // Fireflies
      if(night){const fr=srand(99);for(let i=0;i<6;i++){const fx=w*(0.1+fr()*0.8),fy=h*(0.2+fr()*0.5);const gl=Math.sin(time*0.7+i*2.1)*0.5+0.5;
        ctx.beginPath();ctx.arc(fx+Math.sin(time*0.3+i)*10,fy+Math.cos(time*0.2+i)*8,2+gl*2,0,Math.PI*2);ctx.fillStyle="rgba(255,224,130,"+gl*0.6+")";ctx.fill();
        ctx.beginPath();ctx.arc(fx+Math.sin(time*0.3+i)*10,fy+Math.cos(time*0.2+i)*8,6+gl*6,0,Math.PI*2);ctx.fillStyle="rgba(255,224,130,"+gl*0.1+")";ctx.fill();}}
      // Season
      const season=getSeason();
      if(season==="autumn"){for(let i=0;i<3;i++){const lx=((time*15+i*120)%(w+40))-20,ly=((time*25+i*80)%(h*0.8));ctx.save();ctx.translate(lx,ly);ctx.rotate(time*0.5+i);ctx.fillStyle=["#D4763A","#C4562A","#E4964A"][i];ctx.globalAlpha=0.4;ctx.beginPath();ctx.ellipse(0,0,5,3,0,0,Math.PI*2);ctx.fill();ctx.restore();}}
      else if(season==="spring"){for(let i=0;i<4;i++){const px=((time*10+i*100)%(w+40))-20,py=((time*20+i*70+Math.sin(time+i)*30)%(h*0.7));ctx.globalAlpha=0.3;ctx.fillStyle="#F8BBD0";ctx.beginPath();ctx.ellipse(px,py,3,2,time*0.3+i,0,Math.PI*2);ctx.fill();}}
      else if(season==="winter"){for(let i=0;i<5;i++){const sx=((time*8+i*90)%(w+20))-10,sy=((time*15+i*60)%h);ctx.globalAlpha=0.35;ctx.fillStyle="#FFF";ctx.beginPath();ctx.arc(sx,sy,2,0,Math.PI*2);ctx.fill();}}
      ctx.globalAlpha=1;
      animRef.current=requestAnimationFrame(render);}
    render();
    return()=>{cancelAnimationFrame(animRef.current);window.removeEventListener("resize",resize);};
  },[species.length,night]);

  useEffect(()=>{if(exportRef)exportRef.current=()=>{
    const c=canvasRef.current;if(!c)return null;const exp=document.createElement("canvas");exp.width=1080;exp.height=1080;const ec=exp.getContext("2d");
    ec.fillStyle=night?"#1B1915":"#FAF6F0";ec.fillRect(0,0,1080,1080);ec.drawImage(c,0,80,1080,900);
    ec.font="300 48px Georgia,serif";ec.fillStyle=night?"#E0D8CC":"#3D3629";ec.textAlign="center";ec.fillText("tend",540,60);
    ec.font="16px Georgia,serif";ec.fillStyle=night?"#6B5F50":"#A89F91";ec.fillText(species.length+" species · "+entries.length+" moments tended",540,1050);
    return exp.toDataURL("image/png");};});

  return <canvas ref={canvasRef} className="w-full" style={{height:"min(75vw,380px)",borderRadius:24}} />;
}

// Voice
function useVoice(onResult){const[listening,setListening]=useState(false);const rec=useRef(null);
  const toggle=useCallback(()=>{if(listening){rec.current?.stop();setListening(false);return;}
    const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){alert("Voice not supported in this browser.");return;}
    const r=new SR();r.continuous=false;r.interimResults=false;r.lang="en-US";
    r.onresult=e=>{onResult(e.results[0][0].transcript);setListening(false);};r.onerror=()=>setListening(false);r.onend=()=>setListening(false);
    r.start();rec.current=r;setListening(true);},[listening,onResult]);
  return{listening,toggle};}

// Ambient
function useAmbient(){const refs=useRef([]);const[playing,setPlaying]=useState(false);const[current,setCurrent]=useState(null);
  const stop=useCallback(()=>{refs.current.forEach(r=>{try{r.dispose();}catch{}});refs.current=[];try{Tone.getTransport().stop();}catch{};setPlaying(false);},[]);
  const play=useCallback(async(type)=>{await Tone.start();stop();const n=[];
    if(type==="rain"){const b=new Tone.Noise("brown").start(),bf=new Tone.AutoFilter({frequency:0.06,baseFrequency:150,octaves:3}).start(),bv=new Tone.Volume(-16);b.connect(bf);bf.connect(bv);bv.toDestination();n.push(b,bf,bv);
      const p=new Tone.Noise("pink").start(),pf=new Tone.AutoFilter({frequency:0.15,baseFrequency:800,octaves:2}).start(),pv=new Tone.Volume(-24);p.connect(pf);pf.connect(pv);pv.toDestination();n.push(p,pf,pv);}
    else if(type==="birds"){const rv=new Tone.Reverb(5),vol=new Tone.Volume(-14);rv.connect(vol);vol.toDestination();
      [0,1,2].forEach(i=>{const s=new Tone.AMSynth({harmonicity:2+i,oscillator:{type:"sine"}});s.connect(rv);n.push(s);
        const ns=[["C5","E5","G5","A5"],["D5","F#5","A5","B5"],["E5","G5","B5","D6"]];
        const l=new Tone.Loop(t=>{if(Math.random()>0.4)s.triggerAttackRelease(ns[i][Math.floor(Math.random()*4)],"32n",t);},["3n","2n","1m"][i]);l.start(0);n.push(l);});n.push(rv,vol);Tone.getTransport().start();}
    else if(type==="wind"){const no=new Tone.Noise("pink").start(),f1=new Tone.AutoFilter({frequency:0.02,baseFrequency:80,octaves:5}).start(),f2=new Tone.AutoFilter({frequency:0.07,baseFrequency:300,octaves:2}).start(),v=new Tone.Volume(-18);no.connect(f1);f1.connect(f2);f2.connect(v);v.toDestination();n.push(no,f1,f2,v);}
    else if(type==="night"){const s=new Tone.FMSynth({modulationIndex:8,harmonicity:12,oscillator:{type:"sine"},envelope:{attack:0.01,decay:0.1,sustain:0,release:0.05}});const rv=new Tone.Reverb(4),v=new Tone.Volume(-18);s.connect(rv);rv.connect(v);v.toDestination();
      const l=new Tone.Loop(t=>{if(Math.random()>0.3){const c=2+Math.floor(Math.random()*4);for(let j=0;j<c;j++)s.triggerAttackRelease("C6","64n",t+j*0.06);};},"1n");l.start(0);
      const pd=new Tone.Noise("brown").start(),pf=new Tone.Filter(120,"lowpass"),pv=new Tone.Volume(-26);pd.connect(pf);pf.connect(pv);pv.toDestination();n.push(s,rv,v,l,pd,pf,pv);Tone.getTransport().start();}
    refs.current=n;setPlaying(true);setCurrent(type);},[stop]);
  useEffect(()=>()=>stop(),[stop]);return{playing,current,play,stop};}

// Journal
function JournalView({entries,onRemove,night}){const[tab,setTab]=useState("recent");const txt=night?"#D4CBBF":"#3D3629";const mut=night?"#6B5F50":"#A89F91";
  const months={};entries.forEach(e=>{const mk=monthKey(e.date);if(!months[mk])months[mk]=[];months[mk].push(e);});
  if(!entries.length)return<p className="text-center py-12"style={{fontFamily:"'Cormorant Garamond',serif",color:mut,fontStyle:"italic"}}>Nothing here yet.</p>;
  return(<div style={{animation:"fadeIn 0.5s ease-out"}}><div className="flex gap-1 mb-4 justify-center">
    {[["recent","Recent"],["months","By month"]].map(([k,l])=><button key={k}onClick={()=>setTab(k)}className="px-4 py-1.5 rounded-full text-sm transition-all"style={{background:tab===k?"rgba(168,197,160,0.15)":"none",border:"none",cursor:"pointer",fontFamily:"'DM Sans',sans-serif",fontSize:"0.8rem",color:tab===k?"#5B8C5A":mut}}>{l}</button>)}</div>
    {tab==="recent"&&<div className="flex flex-col gap-2.5">{[...entries].reverse().slice(0,30).map((e,i)=><div key={e.id}className="flex items-start gap-3 p-3.5 rounded-2xl group"style={{background:night?"rgba(255,255,255,0.03)":"rgba(255,255,255,0.45)",border:"1px solid rgba(168,197,160,0.1)",animation:"fadeIn 0.3s ease-out "+i*0.03+"s both"}}>
      <div className="w-3 h-3 rounded-full mt-1.5 shrink-0"style={{background:e.plant.flower}}/><div className="flex-1 min-w-0"><p style={{fontFamily:"'DM Sans',sans-serif",fontSize:"0.9rem",color:txt,lineHeight:1.5}}>{e.text}</p>
      <div className="flex items-center gap-2 mt-1">{e.mood&&<span className="w-2 h-2 rounded-full inline-block"style={{background:MOODS[e.mood]?.c}}/>}<span style={{fontFamily:"'DM Sans',sans-serif",fontSize:"0.7rem",color:mut}}>{fmtDate(e.date)} · {fmtTime(e.date)} · {e.plant.name}</span></div></div>
      <button onClick={()=>onRemove(e.id)}className="opacity-0 group-hover:opacity-100 transition-opacity px-2 py-1 rounded-lg"style={{background:"rgba(0,0,0,0.04)",border:"none",cursor:"pointer",color:mut,fontSize:"0.65rem"}}>×</button></div>)}</div>}
    {tab==="months"&&<div className="flex flex-col gap-4">{Object.entries(months).sort((a,b)=>b[0].localeCompare(a[0])).map(([mk,ents],mi)=>{const[y,m]=mk.split("-");const label=new Date(y,parseInt(m)-1).toLocaleDateString("en-US",{month:"long",year:"numeric"});const sp=[...new Set(ents.map(e=>e.plant.name))];
      return<div key={mk}className="p-4 rounded-2xl"style={{background:night?"rgba(255,255,255,0.03)":"rgba(255,255,255,0.4)",border:"1px solid rgba(168,197,160,0.1)",animation:"fadeIn 0.3s ease-out "+mi*0.06+"s both"}}>
        <h4 style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"1.1rem",color:txt,marginBottom:6}}>{label}</h4>
        <div className="flex flex-wrap gap-1 mb-2">{ents.slice(0,20).map(e=><div key={e.id}className="w-3 h-3 rounded-full"style={{background:e.plant.flower,opacity:0.7}}/>)}</div>
        <p style={{fontFamily:"'DM Sans',sans-serif",fontSize:"0.7rem",color:mut}}>{ents.length} entries · {sp.length} species</p></div>;})}</div>}
  </div>);}

// Reflect
function ReflectView({entries,night}){const[result,setResult]=useState(null);const[loading,setLoading]=useState(false);const[mode,setMode]=useState(null);
  const txt=night?"#D4CBBF":"#5C5344";const mut=night?"#6B5F50":"#A89F91";
  const cats={};entries.forEach(e=>{cats[e.plant.cat||"other"]=(cats[e.plant.cat||"other"]||0)+1;});const total=entries.length||1;const cs=Object.entries(cats).sort((a,b)=>b[1]-a[1]);
  const CC={movement:"#5B8C5A",stillness:"#CE93D8",spirit:"#E0D4B8",reflection:"#FFB300",rest:"#A5D6A7",nourish:"#4FC3F7",connection:"#E91E63",joy:"#FFF176",release:"#78909C",other:"#81C784"};
  async function ask(type){setLoading(true);setMode(type);const summary=entries.slice(-40).map(e=>fmtDate(e.date)+': "'+e.text+'" ('+e.plant.name+')'+(e.mood?' ['+e.mood+']':'')).join("\n");
    const prompts={notice:"You are a gentle wellness companion in Tend. Reflect warmly on patterns. Poetic, not clinical. 3-4 short paragraphs, no lists.",seasonal:"Analyze seasonal/monthly patterns. Warm, observational, 3-4 paragraphs.",playlist:"Suggest 8-10 real songs matching their emotional landscape. Artist — Song, one per line. Warm 2-sentence intro."};
    try{const r=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:1000,system:prompts[type],messages:[{role:"user",content:"My wellness log:\n\n"+summary+"\n\nWhat do you notice?"}]})});const d=await r.json();setResult(d.content.map(c=>c.text||"").join("\n"));}catch{setResult("I couldn't reflect right now.");}setLoading(false);}
  return(<div style={{animation:"fadeIn 0.5s ease-out"}}>
    {entries.length>0&&<div className="mb-8"><h3 className="mb-3"style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"1.2rem",color:txt}}>Your soil</h3>
      <div className="w-full h-7 rounded-full overflow-hidden flex mb-3"style={{background:"rgba(0,0,0,0.04)"}}>{cs.map(([c,n])=><div key={c}className="h-full"style={{width:(n/total)*100+"%",background:CC[c]||"#81C784",opacity:0.7}}/>)}</div>
      <div className="flex flex-wrap gap-x-4 gap-y-1">{cs.map(([c,n])=><div key={c}className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full inline-block"style={{background:CC[c]}}/><span style={{fontFamily:"'DM Sans',sans-serif",fontSize:"0.72rem",color:mut,textTransform:"capitalize"}}>{c} {Math.round((n/total)*100)}%</span></div>)}</div></div>}
    {entries.length<3?<p className="text-center py-4"style={{fontFamily:"'Cormorant Garamond',serif",color:mut,fontStyle:"italic"}}>A few more entries to unlock reflections.</p>
    :!result&&!loading?<div className="flex flex-col items-center gap-2.5">
      {[{k:"notice",l:"What do you notice?",i:"👁️"},{k:"seasonal",l:"Patterns over time?",i:"🍂"},{k:"playlist",l:"Make me a playlist",i:"🎵"}].map(o=><button key={o.k}onClick={()=>ask(o.k)}className="w-full max-w-xs px-5 py-3 rounded-2xl transition-all hover:scale-[1.02] flex items-center gap-3"style={{background:night?"rgba(168,197,160,0.08)":"rgba(168,197,160,0.1)",border:"1px solid rgba(168,197,160,0.2)",cursor:"pointer",fontFamily:"'DM Sans',sans-serif",fontSize:"0.85rem",color:txt}}><span>{o.i}</span> {o.l}</button>)}</div>
    :loading?<div className="text-center py-8"><div className="inline-block w-5 h-5 rounded-full border-2 border-t-transparent animate-spin"style={{borderColor:"#A8C5A0",borderTopColor:"transparent"}}/></div>
    :<div className="rounded-2xl p-5"style={{background:night?"rgba(168,197,160,0.06)":"rgba(168,197,160,0.08)",border:"1px solid rgba(168,197,160,0.15)"}}>{result.split("\n").filter(Boolean).map((l,i)=><p key={i}className="mb-3 last:mb-0 leading-relaxed"style={{fontFamily:mode==="playlist"?"'DM Sans',sans-serif":"'Cormorant Garamond',serif",fontSize:mode==="playlist"?"0.88rem":"1.02rem",color:txt,animation:"fadeIn 0.4s ease-out "+i*0.08+"s both"}}>{l}</p>)}
      <button onClick={()=>{setResult(null);setMode(null);}}className="mt-4 text-sm hover:opacity-70"style={{color:"#A8C5A0",background:"none",border:"none",cursor:"pointer"}}>← Back</button></div>}
  </div>);}

// Letters
function LettersView({letters,setLetters,night}){const[writing,setWriting]=useState(false);const[text,setText]=useState("");const txt=night?"#D4CBBF":"#5C5344";const mut=night?"#6B5F50":"#A89F91";
  function seal(){if(!text.trim())return;const now=new Date(),rv=new Date(now.getTime()+30*864e5);const nl=[...letters,{id:Date.now().toString(),text:text.trim(),written:now.toISOString(),revealDate:rv.toISOString(),opened:false}];setLetters(nl);S.set("letters",nl);setText("");setWriting(false);}
  function open(id){const u=letters.map(l=>l.id===id?{...l,opened:true}:l);setLetters(u);S.set("letters",u);}
  return(<div style={{animation:"fadeIn 0.5s ease-out"}}>
    <div className="flex items-center justify-between mb-4"><h3 style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"1.2rem",color:txt}}>Letters to future you</h3>
      {!writing&&<button onClick={()=>setWriting(true)}className="px-4 py-2 rounded-full text-sm hover:scale-105 transition-all"style={{background:"rgba(168,197,160,0.15)",border:"1px solid rgba(168,197,160,0.25)",cursor:"pointer",color:"#5B8C5A"}}>Write</button>}</div>
    {writing&&<div className="mb-5 rounded-2xl p-4"style={{background:night?"rgba(255,255,255,0.04)":"rgba(255,255,255,0.55)",border:"1px solid rgba(168,197,160,0.2)"}}>
      <textarea value={text}onChange={e=>setText(e.target.value)}placeholder="Dear future me..."rows={5}className="w-full p-3 rounded-xl mb-3 resize-none outline-none"style={{background:night?"rgba(255,255,255,0.06)":"rgba(255,255,255,0.7)",border:"1px solid rgba(168,197,160,0.15)",fontFamily:"'DM Sans',sans-serif",fontSize:"0.88rem",color:txt}}/>
      <div className="flex gap-2"><button onClick={seal}className="px-4 py-2 rounded-full text-sm"style={{background:text.trim()?"linear-gradient(135deg,#A8C5A0,#7BA876)":"rgba(0,0,0,0.06)",color:text.trim()?"#2D3A2E":mut,border:"none",cursor:text.trim()?"pointer":"default",fontWeight:500}}>Seal for 30 days</button>
        <button onClick={()=>{setWriting(false);setText("");}}className="px-4 py-2 rounded-full text-sm"style={{background:"rgba(0,0,0,0.04)",border:"none",cursor:"pointer",color:mut}}>Cancel</button></div></div>}
    {!letters.length&&!writing?<p className="text-center py-8"style={{fontFamily:"'Cormorant Garamond',serif",color:mut,fontStyle:"italic"}}>No letters yet.</p>
    :<div className="flex flex-col gap-2.5">{[...letters].reverse().map((l,i)=>{const ready=new Date(l.revealDate)<=new Date(),dl=daysUntil(l.revealDate);
      return<div key={l.id}className="p-4 rounded-2xl"style={{background:l.opened?"rgba(168,197,160,0.06)":ready?(night?"rgba(168,197,160,0.1)":"rgba(168,197,160,0.12)"):(night?"rgba(255,255,255,0.03)":"rgba(255,255,255,0.4)"),border:"1px solid "+(ready&&!l.opened?"rgba(168,197,160,0.35)":"rgba(168,197,160,0.12)"),animation:"fadeIn 0.3s ease-out "+i*0.04+"s both"}}>
        {l.opened?<><p style={{fontFamily:"'DM Sans',sans-serif",fontSize:"0.88rem",color:txt,lineHeight:1.7,whiteSpace:"pre-wrap"}}>{l.text}</p><p className="mt-2"style={{fontSize:"0.68rem",color:mut}}>Written {fmtDate(l.written)}</p></>
        :ready?<div className="flex items-center justify-between"><div><p style={{fontFamily:"'Cormorant Garamond',serif",color:"#5B8C5A"}}>✨ Ready to open</p><p style={{fontSize:"0.68rem",color:mut}}>Written {fmtDate(l.written)}</p></div>
          <button onClick={()=>open(l.id)}className="px-4 py-2 rounded-full text-sm"style={{background:"linear-gradient(135deg,#A8C5A0,#7BA876)",color:"#2D3A2E",border:"none",cursor:"pointer"}}>Open</button></div>
        :<div className="flex items-center gap-3"><span style={{fontSize:"1.3rem",opacity:0.5}}>✉️</span><div><p style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"0.92rem",color:mut}}>Sealed</p><p style={{fontSize:"0.68rem",color:mut}}>{dl} day{dl!==1?"s":""} left</p></div></div>}</div>;})}</div>}
  </div>);}

// ═══ MAIN ═══
export default function Tend(){
  const[entries,setEntries]=useState([]);const[letters,setLetters]=useState([]);const[input,setInput]=useState("");const[view,setView]=useState("garden");
  const[sugMood,setSugMood]=useState(null);const[accMood,setAccMood]=useState(null);const[shareUrl,setShareUrl]=useState(null);
  const ambient=useAmbient();const exportRef=useRef(null);
  const night=isNight();const season=getSeason();const tod=getTimeOfDay();
  const bg=night?"#1B1915":"#FAF6F0";const tp=night?"#E0D8CC":"#3D3629";const ts=night?"#A89F91":"#6B5F50";const tm=night?"#5C5344":"#B5A999";
  const voice=useVoice(useCallback(t=>setInput(t),[]));

  useEffect(()=>{const e=S.get("entries");if(e)setEntries(e);const l=S.get("letters");if(l)setLetters(l);},[]);
  useEffect(()=>{if(!input.trim()){setSugMood(null);return;}setSugMood(detectMood(input));},[input]);
  function save(ne){setEntries(ne);S.set("entries",ne);}
  function addEntry(){const t=input.trim();if(!t)return;save([...entries,{id:Date.now().toString(),text:t,plant:classify(t),date:new Date().toISOString(),mood:accMood||sugMood}]);setInput("");setSugMood(null);setAccMood(null);}
  function shareGarden(){if(exportRef.current){const url=exportRef.current();if(url)setShareUrl(url);}}
  const today=entries.filter(e=>new Date(e.date).toDateString()===new Date().toDateString());
  const species=[...new Set(entries.map(e=>e.plant.name))];
  const SOUNDS=[{k:"rain",i:"🌧️"},{k:"birds",i:"🐦"},{k:"wind",i:"🌬️"},{k:"night",i:"🦗"}];
  const VIEWS=[{k:"garden",l:"Garden"},{k:"journal",l:"Journal"},{k:"reflect",l:"Reflect"},{k:"letters",l:"Letters"}];

  return(<div className="min-h-screen relative overflow-hidden transition-colors duration-1000"style={{background:bg}}>
    <style>{`@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400&family=DM+Sans:wght@300;400;500&display=swap');
      @keyframes fadeIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}
      @keyframes gFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
      @keyframes pulse{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(1.3);opacity:0.6}}
      *{box-sizing:border-box}body{margin:0}`}</style>
    <div className="max-w-lg mx-auto px-5 py-6 relative"style={{zIndex:10,minHeight:"100vh"}}>
      {/* Header */}
      <header className="mb-2"style={{animation:"fadeIn 0.8s ease-out"}}><div className="flex items-center justify-between">
        <div className="flex gap-1">{SOUNDS.map(s=><button key={s.k}onClick={()=>ambient.playing&&ambient.current===s.k?ambient.stop():ambient.play(s.k)}className="w-7 h-7 rounded-full flex items-center justify-center transition-all hover:scale-110"style={{background:ambient.playing&&ambient.current===s.k?"rgba(168,197,160,0.25)":"transparent",border:ambient.playing&&ambient.current===s.k?"1px solid rgba(168,197,160,0.4)":"1px solid transparent",cursor:"pointer",fontSize:"0.8rem"}}>{s.i}</button>)}</div>
        <h1 style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"2rem",fontWeight:300,color:tp,letterSpacing:"0.1em"}}>tend</h1>
        <div className="flex gap-1">{entries.length>0&&<button onClick={shareGarden}className="w-7 h-7 rounded-full flex items-center justify-center transition-all hover:scale-110"style={{background:"transparent",border:"none",cursor:"pointer",fontSize:"0.8rem"}}title="Share">📤</button>}</div></div>
        <p className="text-center"style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"0.8rem",color:tm,fontStyle:"italic"}}>{season} · {tod}</p></header>

      {/* Share modal */}
      {shareUrl&&<div className="fixed inset-0 flex items-center justify-center p-4"style={{zIndex:100,background:"rgba(0,0,0,0.6)",animation:"fadeIn 0.3s ease-out"}}>
        <div className="rounded-3xl p-5 max-w-sm w-full"style={{background:night?"#2A2520":"#FAF6F0"}}>
          <h3 className="text-center mb-4"style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"1.2rem",color:tp}}>Your garden</h3>
          <img src={shareUrl}className="w-full rounded-2xl mb-4"alt="Garden"style={{border:"1px solid rgba(168,197,160,0.2)"}}/>
          <div className="flex gap-2 justify-center"><a href={shareUrl}download="my-tend-garden.png"className="px-5 py-2.5 rounded-full text-sm no-underline"style={{background:"linear-gradient(135deg,#A8C5A0,#7BA876)",color:"#2D3A2E",fontFamily:"'DM Sans',sans-serif",fontWeight:500}}>Save image</a>
            <button onClick={()=>setShareUrl(null)}className="px-5 py-2.5 rounded-full text-sm"style={{background:"rgba(0,0,0,0.06)",border:"none",cursor:"pointer",color:ts}}>Close</button></div></div></div>}

      {/* Input */}
      <div className="mb-5"style={{animation:"fadeIn 0.8s ease-out 0.15s both"}}>
        <p className="text-center mb-3"style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"1.08rem",color:ts}}>What did you do for yourself today?</p>
        <div className="flex gap-2 items-center">
          <button onClick={voice.toggle}className="shrink-0 w-10 h-10 rounded-full flex items-center justify-center transition-all hover:scale-110"style={{background:voice.listening?"rgba(229,57,53,0.15)":"rgba(168,197,160,0.12)",border:voice.listening?"2px solid rgba(229,57,53,0.4)":"1px solid rgba(168,197,160,0.25)",cursor:"pointer",fontSize:"1rem",animation:voice.listening?"pulse 1.5s ease-in-out infinite":"none"}}>{voice.listening?"🔴":"🎤"}</button>
          <input type="text"className="flex-1 outline-none transition-all"placeholder="or type here..."value={input}onChange={e=>setInput(e.target.value)}onKeyDown={e=>e.key==="Enter"&&addEntry()}style={{background:night?"rgba(255,255,255,0.06)":"rgba(255,255,255,0.55)",border:"1px solid rgba(168,197,160,0.25)",borderRadius:24,padding:"13px 18px",fontFamily:"'DM Sans',sans-serif",fontSize:"0.92rem",color:tp}}/>
          <button onClick={addEntry}className="shrink-0 w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110"style={{background:input.trim()?"linear-gradient(135deg,#A8C5A0,#7BA876)":"rgba(168,197,160,"+(night?"0.1":"0.2")+")",border:"none",cursor:input.trim()?"pointer":"default",boxShadow:input.trim()?"0 3px 12px rgba(123,168,118,0.2)":"none"}}><span style={{fontSize:"1.2rem",color:input.trim()?"#2D3A2E":tm}}>+</span></button></div>
        {sugMood&&input.trim()&&<div className="flex items-center justify-center gap-2 mt-2.5"style={{animation:"fadeIn 0.3s ease-out"}}>
          <span style={{fontFamily:"'DM Sans',sans-serif",fontSize:"0.75rem",color:tm}}>feeling</span>
          <button onClick={()=>setAccMood(accMood===sugMood?null:sugMood)}className="px-3 py-1 rounded-full flex items-center gap-1.5 transition-all hover:scale-105"style={{background:accMood===sugMood?MOODS[sugMood].c+"30":"rgba(0,0,0,0.04)",border:accMood===sugMood?"1px solid "+MOODS[sugMood].c+"50":"1px solid rgba(0,0,0,0.06)",cursor:"pointer"}}>
            <span className="w-2.5 h-2.5 rounded-full inline-block"style={{background:MOODS[sugMood].c}}/><span style={{fontFamily:"'DM Sans',sans-serif",fontSize:"0.75rem",color:tp}}>{sugMood}</span></button>
          <span style={{fontSize:"0.7rem",color:tm}}>?</span></div>}</div>

      {/* Today */}
      {today.length>0&&<div className="mb-4 flex flex-wrap justify-center gap-1.5"style={{animation:"fadeIn 0.4s ease-out"}}>{today.map((e,i)=><span key={e.id}className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full"style={{background:e.plant.flower+"18",border:"1px solid "+e.plant.flower+"30",fontFamily:"'DM Sans',sans-serif",fontSize:"0.78rem",color:tp,animation:"fadeIn 0.3s ease-out "+i*0.08+"s both"}}><span className="w-2 h-2 rounded-full inline-block"style={{background:e.plant.flower}}/><span>{e.text}</span></span>)}</div>}

      {/* Nav */}
      <nav className="flex justify-center gap-0.5 mb-5">{VIEWS.map(v=><button key={v.k}onClick={()=>setView(v.k)}className="px-4 py-1.5 rounded-full transition-all"style={{background:view===v.k?"rgba(168,197,160,0.15)":"none",border:"none",cursor:"pointer",fontFamily:"'DM Sans',sans-serif",fontSize:"0.8rem",color:view===v.k?(night?"#A8C5A0":"#5B8C5A"):tm,fontWeight:view===v.k?500:400}}>{v.l}</button>)}</nav>

      {/* Views */}
      {view==="garden"&&<div style={{animation:"fadeIn 0.6s ease-out"}}>{entries.length===0?
        <div className="text-center py-14"><div style={{fontSize:"3.2rem",animation:"gFloat 3s ease-in-out infinite"}}>🌱</div>
          <p className="mt-5 mx-auto"style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"1.15rem",color:night?"#7A7062":"#A89F91",fontStyle:"italic",maxWidth:260,lineHeight:1.6}}>Your garden is empty soil, waiting for you.<br/><br/>Tap the microphone and tell it what you did for yourself.</p></div>
        :<div><GardenCanvas entries={entries}night={night}exportRef={exportRef}/><p className="text-center mt-3"style={{fontFamily:"'DM Sans',sans-serif",fontSize:"0.75rem",color:tm}}>{species.length} species · {entries.length} moments tended</p></div>}</div>}
      {view==="journal"&&<JournalView entries={entries}onRemove={id=>save(entries.filter(e=>e.id!==id))}night={night}/>}
      {view==="reflect"&&<ReflectView entries={entries}night={night}/>}
      {view==="letters"&&<LettersView letters={letters}setLetters={l=>{setLetters(l);S.set("letters",l);}}night={night}/>}
      <div className="pb-8 mt-10"/>
    </div></div>);}
