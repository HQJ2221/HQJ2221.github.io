const filters=document.querySelector('.filters')
if(filters){
 const apply=tag=>{
  for(const button of filters.querySelectorAll('button'))button.setAttribute('aria-pressed',button.value===tag)
  for(const item of document.querySelectorAll('[data-categories]'))item.hidden=!!tag&&!JSON.parse(item.dataset.categories).includes(tag)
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
 const control=document.querySelector('.motion')
 let paused=reduced.matches,visible=true,time=0,last=0,frame
 function draw(){
  const light=document.documentElement.dataset.theme==='light'
  const s=canvas.width
  ctx.clearRect(0,0,s,s)
  const angle=.39+.21*Math.sin(time*.34),cs=Math.cos(angle),sn=Math.sin(angle)
  const project=([x,y,z])=>[x,y*cs-z*sn]
  ctx.save()
  ctx.translate(s*.5,s*.5)
  ctx.scale(s/6.1,s/6.1)
  ctx.rotate(-.33+.12*Math.sin(time*.24))
  for(const [x,y,z,mark] of points){
   const depth=y*sn+z*cs
   ctx.fillStyle=light?(mark?'#154fc6':'#126bea'):(mark?'#b5fbff':depth>.4?'#5bcaff':'#337aff')
   ctx.globalAlpha=Math.min(1,.46+depth*.21+(mark?.18:0))
   const r=(mark?.026:.016)+depth*.003
   ctx.fillRect(x,y*cs-z*sn,r,r)
  }
  // Follow the 3D centerline with a parallel gripper and a short fading trail.
  const t=.17+time*tau/28
  const ink=light?'#0048be':'#8dfaff'
  ctx.strokeStyle=ink
  ctx.lineWidth=.015
  ctx.lineCap='round'
  let previous=project(center(t-.83))
  for(let i=1;i<=80;i++){
   const next=project(center(t-.83+.83*i/80))
   ctx.globalAlpha=(i/80)**1.5
   ctx.beginPath();ctx.moveTo(...previous);ctx.lineTo(...next);ctx.stroke()
   previous=next
  }
  const [x,y]=previous,[u,v]=project(center(t+.002))
  ctx.translate(x,y);ctx.rotate(Math.atan2(v-y,u-x))
  ctx.fillStyle=light?'#003e99':'#ffffff'
  ctx.shadowColor=ink;ctx.shadowBlur=s*.012
  ctx.beginPath();ctx.arc(0,0,.038,0,tau);ctx.fill()
  ctx.lineWidth=.031;ctx.strokeStyle=ctx.fillStyle
  ctx.beginPath()
  ctx.moveTo(-.24,0);ctx.lineTo(-.14,0)
  for(const sign of [-1,1]){
   ctx.moveTo(-.14,0);ctx.lineTo(-.14,.1*sign);ctx.lineTo(.025,.1*sign);ctx.lineTo(.05,.07*sign)
  }
  ctx.stroke()
  ctx.restore()
 }
 function tick(now){
  if(paused||!visible||document.hidden)return
  if(now-last>=32){
   time+=Math.min(.08,(now-last)/1000)
   last=now
   draw()
  }
  frame=requestAnimationFrame(tick)
 }
 function refresh(){
  cancelAnimationFrame(frame)
  const size=Math.min(1400,Math.ceil(canvas.clientWidth*Math.max(2,devicePixelRatio)))
  if(canvas.width!==size)canvas.width=canvas.height=size
  last=performance.now()
  control.dataset.paused=paused
  control.setAttribute('aria-label',(paused?control.dataset.play:control.dataset.pause)+' '+control.textContent)
  draw()
  if(!paused&&visible&&!document.hidden)frame=requestAnimationFrame(tick)
 }
 control.onclick=()=>{paused=!paused;refresh()}
 new ResizeObserver(refresh).observe(canvas)
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh()}).observe(canvas)
 new MutationObserver(refresh).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']})
 reduced.addEventListener('change',()=>{paused=reduced.matches;refresh()})
 document.addEventListener('visibilitychange',refresh)
 refresh()
}
const article=document.querySelector('main>article')
if(article){
 const all=[...article.querySelectorAll('.body :is(h1,h2,h3,h4,h5,h6)')].filter(h=>!h.closest('blockquote')&&h.textContent.trim())
 const levels=[...new Set(all.map(h=>h.tagName))].sort().slice(0,2)
 const headings=all.filter(h=>levels.includes(h.tagName))
 if(headings.length)setupContents(headings)
}
function setupContents(headings){
 const compact=matchMedia('(max-width:960px)')
 const toc=document.createElement('details')
 toc.className='toc'
 toc.innerHTML='<summary></summary><div></div>'
 toc.querySelector('summary').textContent=document.documentElement.lang==='en'?'On this page':'本页目录'
 const list=toc.lastChild
 const links=headings.map((heading,i)=>{
  if(!heading.id)heading.id='section-'+(i+1)
  const link=document.createElement('a')
  link.href='#'+encodeURIComponent(heading.id)
  const label=heading.cloneNode(true)
  label.querySelectorAll('.katex-mathml').forEach(n=>n.remove())
  link.textContent=label.textContent.trim()
  if(heading.tagName!==headings[0].tagName)link.className='child'
  link.onclick=()=>{if(compact.matches)toc.open=false}
  list.append(link)
  return link
 })
 article.parentElement.classList.add('reading')
 article.before(toc)
 const layout=()=>{toc.open=!compact.matches}
 compact.addEventListener('change',layout)
 layout()
 let active=-1,queued=false
 function highlight(){
  queued=false
  let index=0
  const threshold=compact.matches?96:54
  for(let i=0;i<headings.length&&headings[i].getBoundingClientRect().top<=threshold;i++)index=i
  if(scrollY>0&&scrollY+innerHeight>=document.documentElement.scrollHeight-2)index=headings.length-1
  if(index===active)return
  links[active]?.removeAttribute('aria-current')
  const link=links[index]
  link.setAttribute('aria-current','location')
  active=index
  const y=link.offsetTop-list.scrollTop
  if(y<0||y+link.offsetHeight>list.clientHeight)list.scrollTop=link.offsetTop-list.clientHeight/3
 }
 function update(){if(!queued){queued=true;requestAnimationFrame(highlight)}}
 window.addEventListener('scroll',update,{passive:true})
 window.addEventListener('resize',update)
 window.addEventListener('load',()=>{
  const target=headings.find(h=>'#'+encodeURIComponent(h.id)===location.hash)
  if(target)target.scrollIntoView({behavior:'instant'})
  update()
 })
 toc.addEventListener('toggle',()=>{active=-1;links.forEach(a=>a.removeAttribute('aria-current'));update()})
 highlight()
}
// A failed responsive request gets one retry against the original asset.
for(const image of document.querySelectorAll('main img[loading="lazy"]')){
 let retried=false
 function retry(){
  image.removeAttribute('srcset')
  image.removeAttribute('sizes')
  image.loading='eager'
  image.src=image.getAttribute('src')
 }
 function failed(){
  if(!retried){
   retried=true
   setTimeout(retry,700)
   return
  }
  if(image.nextElementSibling?.classList.contains('retry-image'))return
  const button=document.createElement('button')
  button.className='retry-image'
  button.textContent=document.documentElement.lang==='en'?'Retry image ↻':'重新加载图片 ↻'
  button.onclick=e=>{e.preventDefault();button.remove();retry()}
  const anchor=image.closest('a')
  if(anchor)anchor.after(button)
  else image.after(button)
  image.addEventListener('load',()=>button.remove(),{once:true})
 }
 image.addEventListener('error',failed)
 if(image.complete&&!image.naturalWidth&&image.getAttribute('src'))failed()
}

// Keep inline math on the text baseline unless a single unbreakable
// TeX group exceeds the available line width.
if(article){
 const formulas=[...article.querySelectorAll('.body .katex')].filter(e=>!e.closest('.katex-display'))
 function fitMath(){
  const sizes=formulas.map(e=>{
   const width=e.closest('p,li,blockquote,div.body')?.clientWidth||article.clientWidth
   return [...e.querySelectorAll('.katex-html > .katex-base')].some(g=>g.offsetWidth>width-2)
  })
  formulas.forEach((e,i)=>e.classList.toggle('wide-math',sizes[i]))
 }
 if(formulas.length){
  document.fonts.ready.then(fitMath)
  window.addEventListener('resize',fitMath)
 }
}
