(() => {
"use strict";
const canvas=document.getElementById("game"),ctx=canvas.getContext("2d");
const W=960,H=540,worldW=3100,groundY=470;
const overlay=document.getElementById("overlay"),startBtn=document.getElementById("startBtn");
const coinEl=document.getElementById("coins"),lifeEl=document.getElementById("lives"),scoreEl=document.getElementById("score"),message=document.getElementById("message");
let state="intro",camera=0,score=0,coins=0,lives=3,frame=0,shake=0;
const keys={left:false,right:false,jump:false};
let player,platforms,coinsList,enemies,particles,goal,checkpoint;

function resetLevel(){
 player={x:70,y:360,w:34,h:54,vx:0,vy:0,onGround:false,face:1,inv:0,walk:0};
 platforms=[
  {x:0,y:470,w:640,h:90},{x:720,y:470,w:520,h:90},{x:1330,y:470,w:550,h:90},{x:1970,y:470,w:510,h:90},{x:2580,y:470,w:520,h:90},
  {x:260,y:380,w:125,h:18},{x:470,y:320,w:130,h:18},{x:810,y:375,w:130,h:18},{x:1030,y:315,w:140,h:18},
  {x:1450,y:370,w:130,h:18},{x:1660,y:305,w:140,h:18},{x:2070,y:370,w:130,h:18},{x:2280,y:310,w:140,h:18},{x:2700,y:370,w:130,h:18}
 ];
 coinsList=[];
 [[290,340],[340,340],[500,280],[550,280],[850,335],[900,335],[1060,275],[1110,275],[1485,330],[1535,330],[1695,265],[1745,265],[2110,330],[2160,330],[2315,270],[2365,270],[2735,330],[2785,330],[620,425],[1220,425],[1870,425],[2500,425]].forEach(([x,y])=>coinsList.push({x,y,taken:false}));
 enemies=[
  {x:530,y:430,w:34,h:38,min:500,max:625,v:1.2,alive:true,type:0},
  {x:900,y:430,w:34,h:38,min:760,max:1200,v:1.5,alive:true,type:1},
  {x:1530,y:430,w:34,h:38,min:1350,max:1850,v:1.6,alive:true,type:0},
  {x:2160,y:430,w:34,h:38,min:1990,max:2450,v:1.7,alive:true,type:1},
  {x:2800,y:430,w:40,h:42,min:2630,max:3000,v:1.25,alive:true,type:2}
 ];
 particles=[];goal={x:3000,y:355,w:50,h:115};camera=0;checkpoint=0;
}
resetLevel();
function updateHud(){coinEl.textContent=String(coins).padStart(3,"0");lifeEl.textContent=lives;scoreEl.textContent=String(score).padStart(4,"0")}
function say(t){message.textContent=t;message.classList.remove("hidden");setTimeout(()=>message.classList.add("hidden"),1500)}
function start(){if(state==="intro"||state==="over"||state==="win"){score=0;coins=0;lives=3;resetLevel();updateHud()}state="play";overlay.classList.add("hidden");}
startBtn.addEventListener("click",start);
function endScreen(win){
 state=win?"win":"over";
 overlay.classList.remove("hidden");
 overlay.querySelector(".eyebrow").textContent=win?"A PRINCESA SALVOU O REINO":"A JORNADA AINDA NÃO TERMINOU";
 overlay.querySelector("h1").innerHTML=win?"Viva a<br><em>Princesinha!</em>":"Tente mais<br><em>uma vez!</em>";
 overlay.querySelector(".intro").textContent=win?`Você atravessou Roma Antiga, reuniu ${coins} moedas e venceu os desafios. O império celebra sua coragem!`:"Até as grandes heroínas precisam de uma nova tentativa. Roma espera por você!";
 overlay.querySelector(".dedication").innerHTML="Com carinho, <b>Dri</b> fez esta aventura especialmente para você. ♥";
 startBtn.innerHTML=win?"JOGAR NOVAMENTE ➜":"TENTAR NOVAMENTE ➜";
}
function jump(){if(state!=="play")return;if(player.onGround){player.vy=-12.7;player.onGround=false;burst(player.x+player.w/2,player.y+player.h,"#e7c58b",5)}}
window.addEventListener("keydown",e=>{if(["ArrowLeft","ArrowRight","ArrowUp"," ","a","d","A","D","w","W"].includes(e.key))e.preventDefault();if(e.key==="ArrowLeft"||e.key==="a"||e.key==="A")keys.left=true;if(e.key==="ArrowRight"||e.key==="d"||e.key==="D")keys.right=true;if(e.key===" "||e.key==="ArrowUp"||e.key==="w"||e.key==="W"){if(!keys.jump)jump();keys.jump=true}if(e.key==="Enter"&&state!=="play")start()});
window.addEventListener("keyup",e=>{if(e.key==="ArrowLeft"||e.key==="a"||e.key==="A")keys.left=false;if(e.key==="ArrowRight"||e.key==="d"||e.key==="D")keys.right=false;if([" ","ArrowUp","w","W"].includes(e.key))keys.jump=false});
function bindHold(id,key){const el=document.getElementById(id);el.addEventListener("pointerdown",e=>{e.preventDefault();keys[key]=true;el.setPointerCapture(e.pointerId)});["pointerup","pointercancel","lostpointercapture"].forEach(ev=>el.addEventListener(ev,()=>keys[key]=false))}
bindHold("leftBtn","left");bindHold("rightBtn","right");
const jumpBtn=document.getElementById("jumpBtn");jumpBtn.addEventListener("pointerdown",e=>{e.preventDefault();jumpBtn.setPointerCapture(e.pointerId);if(!keys.jump)jump();keys.jump=true});["pointerup","pointercancel","lostpointercapture"].forEach(ev=>jumpBtn.addEventListener(ev,()=>keys.jump=false));
function rect(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y}
function burst(x,y,color,n){for(let i=0;i<n;i++)particles.push({x,y,vx:(Math.random()-.5)*5,vy:(Math.random()-.8)*-4,life:30,color})}
function hurt(){if(player.inv>0)return;lives--;player.inv=100;player.vy=-7;shake=12;burst(player.x+15,player.y+20,"#f19ab6",12);updateHud();if(lives<=0)setTimeout(()=>endScreen(false),350);else say("Coragem, Princesinha! ❤️")}
function update(){
 if(state!=="play")return;frame++;
 player.vx=(keys.right?3.7:0)-(keys.left?3.7:0);if(player.vx)player.face=Math.sign(player.vx);
 player.x=Math.max(0,Math.min(worldW-player.w,player.x+player.vx));player.walk+=Math.abs(player.vx)*.12;
 player.vy+=.58;let oldY=player.y;player.y+=player.vy;player.onGround=false;
 for(const p of platforms){if(player.x+player.w>p.x&&player.x<p.x+p.w&&oldY+player.h<=p.y+5&&player.y+player.h>=p.y&&player.vy>=0){player.y=p.y-player.h;player.vy=0;player.onGround=true}}
 if(player.y>H+100)hurt(),player.y=300,player.x=Math.max(camera+30,player.x-80);
 if(player.inv>0)player.inv--;
 for(const c of coinsList){if(!c.taken&&Math.hypot(player.x+17-c.x,player.y+22-c.y)<32){c.taken=true;coins++;score+=100;burst(c.x,c.y,"#ffdc70",9);updateHud()}}
 for(const en of enemies){if(!en.alive)continue;en.x+=en.v;if(en.x<en.min||en.x+en.w>en.max)en.v*=-1;
  if(rect(player,en)){if(player.vy>1&&player.y+player.h-en.y<23){en.alive=false;player.vy=-8;score+=250;burst(en.x+17,en.y+15,"#f5b96e",12);updateHud()}else hurt()}
 }
 for(const p of particles){p.x+=p.vx;p.y+=p.vy;p.vy+=.15;p.life--}particles=particles.filter(p=>p.life>0);
 if(player.x>camera+W*.55)camera=Math.min(worldW-W,player.x-W*.55);
 if(player.x+player.w>goal.x){score+=500;updateHud();endScreen(true)}
}
function roundRect(x,y,w,h,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()}
function drawBackground(){
 let g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,"#f5b77f");g.addColorStop(.55,"#d98f78");g.addColorStop(1,"#70445b");ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 // warm sun and distant hills
 ctx.fillStyle="#ffe3a0";ctx.beginPath();ctx.arc(760,105,48,0,Math.PI*2);ctx.fill();
 ctx.fillStyle="#a86669";ctx.beginPath();ctx.moveTo(0,340);ctx.lineTo(150,235);ctx.lineTo(280,340);ctx.lineTo(430,250);ctx.lineTo(610,350);ctx.lineTo(780,230);ctx.lineTo(960,345);ctx.lineTo(960,470);ctx.lineTo(0,470);ctx.fill();
 // Roman aqueduct silhouette
 ctx.fillStyle="#8c5960";for(let x=-((camera*.25)%260)-20;x<W+260;x+=260){ctx.fillRect(x,260,220,14);for(let j=0;j<4;j++){ctx.fillRect(x+j*58+8,274,12,90);ctx.fillRect(x+j*58+38,274,12,90);ctx.fillStyle="#d69b7c";ctx.beginPath();ctx.arc(x+j*58+29,300,21,Math.PI,0);ctx.fill();ctx.fillStyle="#8c5960"}}
 // Colosseum
 let cx=520-(camera*.42%1200);if(cx< -400)cx+=1200;
 ctx.fillStyle="#a96f68";ctx.fillRect(cx,230,310,120);ctx.fillStyle="#e1a27e";ctx.fillRect(cx-12,220,334,14);
 for(let row=0;row<2;row++)for(let i=0;i<8;i++){let x=cx+14+i*38,y=260+row*44;ctx.fillStyle="#75495a";ctx.beginPath();ctx.arc(x+12,y+14,12,Math.PI,0);ctx.fill();ctx.fillRect(x,y+14,24,20);ctx.fillStyle="#e8ae88";ctx.fillRect(x-3,y+34,30,5)}
}
function drawGround(){
 for(const p of platforms){ctx.fillStyle="#9b684f";ctx.fillRect(p.x-camera,p.y,p.w,p.h);ctx.fillStyle="#e5b17a";ctx.fillRect(p.x-camera,p.y,p.w,9);ctx.fillStyle="#7a4d4a";for(let x=p.x+10;x<p.x+p.w-5;x+=38)ctx.fillRect(x-camera,p.y+24,22,5)}
 // decorative grass / tile edges
}
function drawCoin(c){let pulse=Math.sin(frame*.12+c.x)*.18+1;ctx.save();ctx.translate(c.x-camera,c.y);ctx.scale(pulse,1);ctx.fillStyle="#9b5b2c";ctx.beginPath();ctx.arc(0,0,11,0,Math.PI*2);ctx.fill();ctx.fillStyle="#ffd65f";ctx.beginPath();ctx.arc(0,0,8,0,Math.PI*2);ctx.fill();ctx.fillStyle="#fff0a5";ctx.font="bold 12px serif";ctx.textAlign="center";ctx.fillText("★",0,4);ctx.restore()}
function drawPrincess(){
 let x=player.x-camera,y=player.y;if(player.inv>0&&Math.floor(frame/6)%2===0)return;
 ctx.save();ctx.translate(x+17,y);if(player.face<0)ctx.scale(-1,1);
 // hair behind head
 roundRect(-13,4,27,30,9,"#633047");roundRect(-11,-4,23,23,8,"#f2c69e");
 // hair and face
 roundRect(-12,-8,24,15,7,"#71354a");ctx.fillStyle="#f3caa6";ctx.fillRect(-8,1,17,12);
 ctx.fillStyle="#38243a";ctx.fillRect(3,4,3,3);ctx.fillRect(-5,4,3,3);ctx.fillStyle="#d46d7f";ctx.fillRect(0,11,4,2);
 // crown
 ctx.fillStyle="#f6cb61";ctx.beginPath();ctx.moveTo(-10,-8);ctx.lineTo(-8,-19);ctx.lineTo(-2,-12);ctx.lineTo(2,-21);ctx.lineTo(7,-12);ctx.lineTo(11,-18);ctx.lineTo(10,-7);ctx.closePath();ctx.fill();ctx.fillStyle="#d76f91";ctx.fillRect(0,-15,4,4);
 // dress and arms
 ctx.fillStyle="#b64d79";ctx.beginPath();ctx.moveTo(-9,14);ctx.lineTo(9,14);ctx.lineTo(17,47);ctx.lineTo(-17,47);ctx.closePath();ctx.fill();
 ctx.fillStyle="#f3c2d0";ctx.fillRect(-5,16,10,25);ctx.fillStyle="#f6d17b";ctx.fillRect(-10,43,21,4);
 ctx.fillStyle="#f2c69e";ctx.fillRect(-15,19,6,16);ctx.fillRect(9,19,6,16);
 // legs
 let step=player.onGround?Math.sin(player.walk)*3:0;ctx.fillStyle="#59344b";ctx.fillRect(-9,47,6,7+step);ctx.fillRect(4,47,6,7-step);
 ctx.fillStyle="#f2d39a";ctx.fillRect(-12,52+step,11,3);ctx.fillRect(2,52-step,11,3);
 ctx.restore();
}
function drawEnemy(e){let x=e.x-camera,y=e.y;if(e.type===2){roundRect(x,y+8,40,34,9,"#554c70");ctx.fillStyle="#d9b16e";ctx.fillRect(x+7,y,26,12);ctx.fillStyle="#f8d5a0";ctx.fillRect(x+9,y+18,6,6);ctx.fillRect(x+25,y+18,6,6);ctx.fillStyle="#8b334f";ctx.fillRect(x+14,y+29,13,4)}else{roundRect(x,y+7,34,30,8,e.type===0?"#58745d":"#4e647f");ctx.fillStyle="#e9c08d";ctx.fillRect(x+4,y,26,12);ctx.fillStyle="#fff0c8";ctx.fillRect(x+8,y+17,5,5);ctx.fillRect(x+22,y+17,5,5);ctx.fillStyle="#382b3b";ctx.fillRect(x+11,y+26,13,3)}}
function drawGoal(){let x=goal.x-camera;ctx.fillStyle="#e5bd74";ctx.fillRect(x+8,goal.y,34,115);ctx.fillStyle="#75495a";ctx.beginPath();ctx.arc(x+25,goal.y+35,17,Math.PI,0);ctx.fill();ctx.fillRect(x+8,goal.y+35,34,80);ctx.fillStyle="#ffe3a0";ctx.fillRect(x+20,goal.y+52,10,63);ctx.fillStyle="#f8d67d";ctx.font="bold 23px serif";ctx.fillText("✦",x+13,goal.y+31);ctx.fillStyle="#f3d89b";ctx.font="bold 11px Cinzel,serif";ctx.fillText("ROMA",x-1,goal.y-10)}
function draw(){
 ctx.clearRect(0,0,W,H);drawBackground();drawGround();coinsList.forEach(c=>{if(!c.taken)drawCoin(c)});enemies.forEach(e=>{if(e.alive)drawEnemy(e)});drawGoal();drawPrincess();
 for(const p of particles){ctx.globalAlpha=Math.max(0,p.life/30);ctx.fillStyle=p.color;ctx.fillRect(p.x-camera,p.y,5,5)}ctx.globalAlpha=1;
 // foreground columns as framing
 ctx.fillStyle="#6e4853";ctx.fillRect(0,0,12,H);ctx.fillRect(W-12,0,12,H);
 if(shake>0){shake--}
}
function loop(){update();draw();requestAnimationFrame(loop)}
updateHud();loop();
})();
