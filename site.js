const filters=document.querySelector('.filters')
if(filters){
 const apply=tag=>{
  for(const button of filters.querySelectorAll('button'))button.setAttribute('aria-pressed',button.value===tag)
  for(const item of document.querySelectorAll('[data-tags]'))item.hidden=!!tag&&!JSON.parse(item.dataset.tags).includes(tag)
 }
 filters.onclick=e=>{
  const button=e.target.closest('button')
  if(button)apply(button.value)
 }
}
const canvas=document.querySelector('canvas')
if(canvas){
 const ctx=canvas.getContext('2d'),tau=2*Math.PI
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 // A torus knot sampled in orthogonal rings along its tangent.
 function center(t){
  const r=1.62+.58*Math.cos(3*t)
  return [r*Math.cos(2*t),r*Math.sin(2*t),.9*Math.sin(3*t)]
 }
 const unit=v=>{const l=Math.hypot(...v);return v.map(x=>x/l)}
 const points=[]
 for(let i=0;i<260;i++){
  const t=i*tau/260,p=center(t)
  const [x,y,z]=unit(center(t+.0001).map((a,j)=>a-p[j]))
  const [a,b]=unit([-y,x])
  for(let k=0;k<40;k++){
   const u=k*tau/40,h=.51*Math.cos(u),w=.51*Math.sin(u)
   points.push([p[0]+a*h-z*b*w,p[1]+b*h+z*a*w,p[2]+(x*b-y*a)*w,k%5===0])
  }
 }
 let start=performance.now(),frame
 function draw(now){
  const light=document.documentElement.dataset.theme==='light'
  const s=canvas.width
  ctx.clearRect(0,0,s,s)
  const f=reduced.matches?1:Math.min(1,Math.max(0,(now-start)/1500))
  const angle=.38+.55*(1-f)**3,cs=Math.cos(angle),sn=Math.sin(angle)
  ctx.save()
  ctx.translate(s*.5,s*.5)
  ctx.scale(s/6.1,s/6.1)
  ctx.rotate(-.33)
  for(const [x,y,z,mark] of points){
   const depth=y*sn+z*cs
   ctx.fillStyle=light?(mark?'#154fc6':'#126bea'):(mark?'#b5fbff':depth>.4?'#5bcaff':'#337aff')
   ctx.globalAlpha=Math.min(1,(.52+depth*.22+(mark?.2:0))*(.3+.7*f))
   const r=(mark?.026:.016)+depth*.003
   ctx.fillRect(x,y*cs-z*sn,r,r)
  }
  ctx.restore()
  if(f<1)frame=requestAnimationFrame(draw)
 }
 function refresh(){
  cancelAnimationFrame(frame)
  canvas.width=canvas.height=Math.min(1600,Math.ceil(canvas.clientWidth*Math.max(2,devicePixelRatio)))
  draw(performance.now())
 }
 new ResizeObserver(refresh).observe(canvas)
 new MutationObserver(refresh).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']})
 reduced.addEventListener('change',refresh)
 refresh()
}