(()=>{'use strict';
const c=document.querySelector('#game'),x=c.getContext('2d'),W=1280,H=720,top=108,bottom=680;
let keys=new Set(),score=[0,0],limit=5,state='menu',pause=false,ball={x:640,y:394,vx:0,vy:0,r:9},p=[{x:48,y:394,w:16,h:110,color:'#00ebff'},{x:1232,y:394,w:16,h:110,color:'#ff28be'}],serve=0,winner=0,particles=[];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rand=(a,b)=>a+Math.random()*(b-a);
function reset(){score=[0,0];winner=0;p.forEach(a=>a.y=394);state='serve';serve=1;ball.x=640;ball.y=394;ball.vx=ball.vy=0;pause=false;particles=[]}
function launch(){let a=rand(-.45,.45),d=Math.random()<.5?-1:1;ball.vx=Math.cos(a)*460*d;ball.vy=Math.sin(a)*460;state='play'}
function emit(px,py,color){for(let i=0;i<14;i++){let a=rand(0,6.28),v=rand(50,240);particles.push({x:px,y:py,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:.6,color})}}
function update(dt){if(state==='menu'||state==='over'||pause)return;
 if(state==='serve'){serve-=dt;if(serve<=0)launch();return}
 p[0].y=clamp(p[0].y+((keys.has('s')?1:0)-(keys.has('w')?1:0))*640*dt,top+55,bottom-55);
 p[1].y=clamp(p[1].y+((keys.has('arrowdown')?1:0)-(keys.has('arrowup')?1:0))*640*dt,top+55,bottom-55);
 const steps=Math.max(1,Math.ceil(Math.hypot(ball.vx,ball.vy)*dt/5)),h=dt/steps;
 for(let n=0;n<steps;n++){ball.x+=ball.vx*h;ball.y+=ball.vy*h;
 if(ball.y<top+ball.r||ball.y>bottom-ball.r){ball.vy*=-1;ball.y=clamp(ball.y,top+ball.r,bottom-ball.r);emit(ball.x,ball.y,'#965aff')}
 for(let i=0;i<2;i++){let a=p[i],dx=ball.x-a.x,dy=ball.y-a.y;if(Math.abs(dx)<a.w/2+ball.r&&Math.abs(dy)<a.h/2+ball.r&&ball.vx*(i===0?-1:1)<0){let off=clamp(dy/(a.h/2),-1,1);ball.vx=(i===0?1:-1)*Math.min(Math.hypot(ball.vx,ball.vy)*1.06,1600)*Math.cos(off*.9);ball.vy=Math.min(Math.hypot(ball.vx,ball.vy)*1.06,1600)*Math.sin(off*.9);ball.x=a.x+(i===0?1:-1)*25;emit(ball.x,ball.y,a.color)}}
 if(ball.x<0||ball.x>W){let s=ball.x<0?1:0;score[s]++;emit(ball.x,ball.y,s?'#ff28be':'#00ebff');if(score[s]>=limit){winner=s;state='over'}else{state='serve';serve=1;ball.x=640;ball.y=394;ball.vx=ball.vy=0}break}}
}
function draw(){x.fillStyle='#050310';x.fillRect(0,0,W,H);let g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,'#110a27');g.addColorStop(1,'#050310');x.fillStyle=g;x.fillRect(0,0,W,H);
 x.strokeStyle='#56358a55';x.lineWidth=1;for(let xx=0;xx<W;xx+=40){x.beginPath();x.moveTo(xx,top);x.lineTo(xx,bottom);x.stroke()}x.setLineDash([12,15]);x.strokeStyle='#965aff';x.beginPath();x.moveTo(640,top);x.lineTo(640,bottom);x.stroke();x.setLineDash([]);
 x.strokeStyle='#965aff';x.lineWidth=3;x.shadowColor='#965aff';x.shadowBlur=18;x.beginPath();x.moveTo(0,top);x.lineTo(W,top);x.moveTo(0,bottom);x.lineTo(W,bottom);x.stroke();x.shadowBlur=0;
 x.textAlign='center';x.font='600 48px system-ui';x.fillStyle='#00ebff';x.fillText(score[0],320,58);x.fillStyle='#ff28be';x.fillText(score[1],960,58);
 p.forEach(a=>{x.fillStyle=a.color;x.shadowColor=a.color;x.shadowBlur=24;x.beginPath();x.roundRect(a.x-a.w/2,a.y-a.h/2,a.w,a.h,7);x.fill()});x.shadowBlur=0;
 particles.forEach(a=>{x.globalAlpha=a.t/.6;x.fillStyle=a.color;x.beginPath();x.arc(a.x,a.y,3,0,6.28);x.fill()});x.globalAlpha=1;
 if(state!=='menu'){x.fillStyle='#fff5aa';x.shadowColor='#fff5aa';x.shadowBlur=26;x.beginPath();x.arc(ball.x,ball.y,ball.r,0,6.28);x.fill();x.shadowBlur=0}
 x.textAlign='center';if(state==='menu'){x.fillStyle='#00ebff';x.font='bold 76px system-ui';x.fillText('NEON',520,190);x.fillStyle='#ff28be';x.fillText('PONG',760,190);x.fillStyle='#f0f0ff';x.font='26px system-ui';x.fillText('ENTER  ·  INICIAR PARTIDA',640,330);x.fillText('W / S  ·  JOGADOR 1',640,390);x.fillText('↑ / ↓  ·  JOGADOR 2',640,435);x.fillText('PRIMEIRO A 5 PONTOS VENCE',640,500)}
 if(state==='serve'){x.fillStyle='#ffdc3c';x.font='26px system-ui';x.fillText('PREPARE-SE...',640,350)}
 if(pause){x.fillStyle='#f0f0ff';x.font='bold 54px system-ui';x.fillText('PAUSADO',640,360)}
 if(state==='over'){x.fillStyle='#f0f0ff';x.font='bold 52px system-ui';x.fillText('JOGADOR '+(winner+1)+' VENCEU!',640,350);x.font='24px system-ui';x.fillText('ENTER PARA JOGAR NOVAMENTE',640,410)}
}
let last=performance.now();function loop(now){let dt=Math.min((now-last)/1000,.04);last=now;update(dt);particles.forEach(a=>{a.x+=a.vx*dt;a.y+=a.vy*dt;a.t-=dt});particles=particles.filter(a=>a.t>0);draw();requestAnimationFrame(loop)}
window.addEventListener('keydown',e=>{let k=e.key.toLowerCase();if(k.startsWith('arrow')||k===' ')e.preventDefault();keys.add(k);if(k==='enter'){if(state==='menu'||state==='over')reset()}if(k==='m'){state='menu';pause=false}if((k==='p'||k==='escape')&&state!=='menu'&&state!=='over')pause=!pause;if(k==='r'&&state!=='menu')reset()});window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));window.addEventListener('blur',()=>keys.clear());requestAnimationFrame(loop);
})();