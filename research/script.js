const root=document.documentElement;
const theme=document.querySelector('#theme');
const read=key=>{try{return localStorage.getItem(key)}catch{return null}};
const store=(key,value)=>{try{localStorage.setItem(key,value);return true}catch{return false}};

const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d');
const {sin,cos,PI,hypot}=Math;
const norm=v=>v.map(x=>x/hypot(...v));
const cross=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d];
const center=t=>[sin(t)+2*sin(2*t),cos(t)-2*cos(2*t),-sin(3*t)];
const rows=102,cols=14;
const ring=Array.from({length:rows},(_,i)=>{
  const t=i*2*PI/rows,p=center(t);
  const tangent=norm([cos(t)+4*cos(2*t),-sin(t)+4*sin(2*t),-3*cos(3*t)]);
  const u=norm(cross(tangent,[0,0,1])),v=cross(tangent,u);
  return Array.from({length:cols},(_,j)=>{
    const a=j*2*PI/cols;
    return p.map((x,k)=>x+.52*(u[k]*cos(a)+v[k]*sin(a)));
  });
});
let yaw=-.23,pitch=.28;
function draw(){
  const css=getComputedStyle(root);
  const pts=ring.map(row=>row.map(([x,y,z])=>{
    const x1=x*cos(yaw)+z*sin(yaw),z1=z*cos(yaw)-x*sin(yaw);
    return [390+108*x1,413+108*(y*cos(pitch)-z1*sin(pitch)),y*sin(pitch)+z1*cos(pitch)];
  }));
  const faces=[];
  for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
    const a=pts[i],b=pts[(i+1)%rows],k=(j+1)%cols;
    const quad=[a[j],b[j],b[k],a[k]];
    faces.push([quad.reduce((n,q)=>n+q[2],0),quad]);
  }
  ctx.clearRect(0,0,780,780);
  ctx.strokeStyle=css.getPropertyValue('--grid').trim();
  ctx.lineWidth=1.8;ctx.lineJoin='round';
  const paper=css.getPropertyValue('--paper').trim(),tint=css.getPropertyValue('--fill').trim();
  const colors=Array.from({length:21},(_,i)=>'color-mix(in srgb,'+paper+' '+(40+3*i)+'%,'+tint+')');
  const tintOK=CSS.supports('color',colors[0]);
  for(const [depth,q] of faces.sort((a,b)=>a[0]-b[0])){
    ctx.beginPath();ctx.moveTo(q[0][0],q[0][1]);
    for(const p of q.slice(1))ctx.lineTo(p[0],p[1]);
    ctx.closePath();ctx.fillStyle=paper;
    if(tintOK)ctx.fillStyle=colors[Math.max(0,Math.min(20,Math.round(11+depth)))];
    ctx.fill();ctx.stroke();
  }
}
function mode(dark){
  root.classList.toggle('dark',dark);
  theme.setAttribute('aria-label',dark?'Switch to light mode':'Switch to dark mode');
  draw();
}
const saved=read('kaixu-research-mode');
mode(saved?saved==='dark':matchMedia('(prefers-color-scheme: dark)').matches);
theme.onclick=()=>{const dark=!root.classList.contains('dark');mode(dark);store('kaixu-research-mode',dark?'dark':'light')};
let drag=null;
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,yaw,pitch]};
canvas.onpointermove=e=>{
  if(!drag)return;
  yaw=drag[2]+(e.clientX-drag[0])*.012;pitch=drag[3]+(e.clientY-drag[1])*.012;
  draw();
};
canvas.onlostpointercapture=()=>drag=null;
canvas.ondblclick=()=>{yaw=-.23;pitch=.28;draw()};
canvas.onkeydown=e=>{
  const d={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
  if(d){e.preventDefault();yaw+=d[0]*.16;pitch+=d[1]*.16;draw()}
};
