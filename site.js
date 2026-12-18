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
 // Equal masses, G=1. Integrate one period of the figure-eight choreography
 // with velocity Verlet. Replay the sampled orbit to prevent long-term drift.
 const steps=3600,dt=6.32591398/steps
 const bodies=[
  [-.97000436,.24308753,.466203685,.43236573],
  [.97000436,-.24308753,.466203685,.43236573],
  [0,0,-.93240737,-.86473146]
 ]
 function forces(){
  const a=[[0,0],[0,0],[0,0]]
  for(let i=0;i<3;i++)for(let j=i+1;j<3;j++){
   const dx=bodies[j][0]-bodies[i][0],dy=bodies[j][1]-bodies[i][1]
   const k=(dx*dx+dy*dy)**-1.5
   a[i][0]+=dx*k;a[i][1]+=dy*k
   a[j][0]-=dx*k;a[j][1]-=dy*k
  }
  return a
 }
 const tracks=bodies.map(()=>[])
 let accel=forces()
 for(let n=0;n<steps;n++){
  bodies.forEach((b,i)=>{
   tracks[i].push([b[0],b[1]])
   for(let d=0;d<2;d++){
    b[d+2]+=accel[i][d]*dt/2
    b[d]+=b[d+2]*dt
   }
  })
  accel=forces()
  bodies.forEach((b,i)=>{for(let d=0;d<2;d++)b[d+2]+=accel[i][d]*dt/2})
 }
 let seed=73
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 const stars=Array.from({length:420},()=>[random()*tau,Math.sqrt(random())*246,random()])
 const control=document.querySelector('.motion')
 let paused=reduced.matches,visible=true,time=0,last=0,frame
 function draw(){
  const light=document.documentElement.dataset.theme==='light'
  const palette=light?['#1352d9','#a74809','#007f93']:['#69a9ff','#ffbd72','#61f6ed']
  const ink=light?'#3261aa':'#a9d8ff'
  const size=canvas.width
  ctx.clearRect(0,0,size,size)
  ctx.save()
  ctx.translate(size/2,size/2)
  ctx.scale(size/500,size/500)
  ctx.fillStyle=ink
  for(const [a,r,l] of stars){
   const x=Math.cos(a)*r,y=Math.sin(a)*r
   ctx.globalAlpha=(.35+.25*Math.cos(time*.8+a*12))*l*Math.min(1,(250-r)/48)
   ctx.fillRect(x,y,1+l,1+l)
   if(l>.97){ctx.fillRect(x-3,y,8,1);ctx.fillRect(x,y-3,1,8)}
  }
  ctx.strokeStyle=ink
  ctx.lineWidth=.65
  ctx.globalAlpha=.23
  ctx.beginPath();ctx.arc(0,0,220,0,tau);ctx.stroke()
  for(let n=0;n<120;n++){
   ctx.rotate(tau/120)
   ctx.fillRect(224,-.55,n%10===0?9:n%5===0?5:2,1.1)
  }
  ctx.rotate(-.56+.12*Math.sin(time*.18))
  const pos=(i,n)=>tracks[i][(n+steps)%steps].map(x=>x*203)
  ctx.beginPath()
  for(let n=0;n<steps;n+=4)ctx.lineTo(...pos(0,n))
  ctx.closePath();ctx.globalAlpha=.4;ctx.lineWidth=1;ctx.stroke()
  const at=Math.floor((.056+time/22)%1*steps)
  for(let i=0;i<3;i++){
   const color=palette[i]
   ctx.lineCap='round'
   ctx.strokeStyle=color
   for(let n=0;n<180;n++){
    const j=at-900+5*n
    ctx.globalAlpha=(n+1)/180
    ctx.lineWidth=.7+1.7*n/180
    ctx.beginPath();ctx.moveTo(...pos(i,j));ctx.lineTo(...pos(i,j+5));ctx.stroke()
   }
   const [x,y]=pos(i,at)
   ctx.save();ctx.translate(x,y)
   ctx.globalAlpha=1
   const glow=ctx.createRadialGradient(0,0,3,0,0,58)
   glow.addColorStop(0,color+'ff');glow.addColorStop(.22,color+'72');glow.addColorStop(1,color+'00')
   ctx.fillStyle=glow;ctx.fillRect(-58,-58,116,116)
   const core=ctx.createRadialGradient(-2,-3,0,0,0,10)
   core.addColorStop(0,'#ffffff');core.addColorStop(.45,light?color:'#fffdf4');core.addColorStop(1,color)
   ctx.fillStyle=core
   ctx.beginPath();ctx.arc(0,0,9,0,tau);ctx.fill()
   ctx.restore()
  }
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

if(article){
 const topLink=document.createElement('a')
 topLink.href='#top'
 topLink.className='back-top'
 topLink.title=document.documentElement.lang==='en'?'Back to top':'回到顶部'
 topLink.setAttribute('aria-label',topLink.title)
 topLink.innerHTML='<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h14M5 14l7-7 7 7M12 7v14"/></svg>'
 document.body.append(topLink)
 function showTop(){topLink.hidden=scrollY<Math.max(1,Math.min(320,innerHeight*.36,(document.documentElement.scrollHeight-innerHeight)*.5))}
 window.addEventListener('scroll',showTop,{passive:true})
 window.addEventListener('resize',showTop)
 showTop()

 // Preserve authored colors in light mode. Lighten only insufficient contrast
 // against the dark reading background, retaining hue and emphasis.
 const ctx=document.createElement('canvas').getContext('2d',{willReadFrequently:true})
 ctx.canvas.width=ctx.canvas.height=1
 const colors=new Map()
 function luminance(rgb){
  const [r,g,b]=rgb.map(v=>v<=10?v/3294.6:((v/255+.055)/1.055)**2.4)
  return .2126*r+.7152*g+.0722*b
 }
 function readable(color){
  if(colors.has(color))return colors.get(color)
  ctx.clearRect(0,0,1,1)
  ctx.fillStyle=color;ctx.fillRect(0,0,1,1)
  const [r,g,b,a]=ctx.getImageData(0,0,1,1).data
  const rgb=[r,g,b],bg=[7,18,37]
  const ratio=c=>(luminance(c)+.05)/(luminance(bg)+.05)
  let result=''
  if(a===255&&ratio(rgb)<5.5){
   let mix=.1,next
   do{next=rgb.map((v,i)=>Math.round(v+(bg[i]*.25+244-v)*mix));mix+=.025}while(ratio(next)<7&&mix<1)
   result='rgb('+next.join(',')+')'
  }
  colors.set(color,result)
  return result
 }
 const items=[]
 for(const el of article.querySelectorAll('.body [color],.body [style*=color i]')){
  const color=el.style.color||el.getAttribute('color')
  if(!color||el.closest('.katex,pre,code,svg')||!CSS.supports('color',color)||/var\(|currentcolor|inherit/i.test(color))continue
  const replacement=readable(color)
  if(replacement)items.push([el,replacement,el.style.color,el.style.getPropertyPriority('color')])
 }
 function adaptColors(){
  const dark=document.documentElement.dataset.theme!=='light'
  for(const [el,replacement,original,priority] of items){
   const prop=el.tagName==='HR'?'border-color':'color'
   if(dark)el.style.setProperty(prop,replacement,'important')
   else if(original)el.style.setProperty(prop,original,priority)
   else el.style.removeProperty(prop)
  }
 }
 adaptColors()
 new MutationObserver(adaptColors).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']})
}

