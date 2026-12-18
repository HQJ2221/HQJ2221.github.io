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
 const ctx=canvas.getContext('2d')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const control=document.querySelector('.motion')
 const renderScene=makeScene(canvas,ctx)
 let paused=reduced.matches,visible=true,time=0,last=0,frame
 function draw(){renderScene(time,document.documentElement.dataset.theme==='light')}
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


// Star catcher
function makeScene(canvas,g){
 const tau=2*Math.PI
 return (t,light)=>{
  const ink=light?'#15396b':'#daebff',blue=light?'#0063cd':'#64c6ff',bg=light?'#fff':'#071225'
  g.save()
  g.clearRect(0,0,canvas.width,canvas.height)
  g.scale(canvas.width/500,canvas.width/500)
  g.lineJoin=g.lineCap='round'
  function stroke(color,width){
   g.lineWidth=width
   g.strokeStyle=color
   g.stroke()
  }
  function path(d,color=ink,w=2,fill){
   const p=new Path2D(d)
   if(fill){g.fillStyle=fill;g.fill(p)}
   g.strokeStyle=color;g.lineWidth=w;g.stroke(p)
  }
  function dot(x,y,r,fill,edge,w=2){
   g.beginPath();g.arc(x,y,r,0,tau)
   g.fillStyle=fill;g.fill()
   if(edge)stroke(edge,w)
  }
  function star(x,y,r){
   g.save();g.translate(x,y);g.scale(r,r)
   g.fillStyle=blue
   g.fill(new Path2D('M0 -1 Q.08 -.08 .82 0 Q.08 .08 0 1 Q-.08 .08 -.82 0 Q-.08 -.08 0 -1'))
   g.restore()
  }
  const phase=t*.48
  g.globalAlpha=.38
  g.beginPath();g.ellipse(249,252,215,113,-.54,0,tau);stroke(blue,1)
  g.save();g.translate(249,252);g.rotate(-.54)
  dot(215*Math.cos(phase*.45+1.6),113*Math.sin(phase*.45+1.6),4,blue)
  g.restore()
  g.globalAlpha=1
  star(315,68,8);star(205,331,6)
  for(const [x,y] of [[95,154],[242,87],[411,276],[161,390],[114,312],[369,100],[78,248],[290,225]]){
   dot(x,y,1.6,blue)
  }
  // Solve the two links for a wrist that follows the star.
  const x=139+15*Math.sin(phase),y=220+20*Math.cos(phase)
  const angle=2.23+.16*Math.sin(phase)
  const wx=x-87*Math.cos(angle),wy=y-87*Math.sin(angle)
  const bx=309,by=359,L=167,M=159
  const dx=wx-bx,dy=wy-by,d=Math.hypot(dx,dy)
  const a=Math.atan2(dy,dx)+Math.acos((L*L+d*d-M*M)/(2*L*d))
  const ex=bx+L*Math.cos(a),ey=by+L*Math.sin(a)
  function link(x,y,a,len,r){
   g.save();g.translate(x,y);g.rotate(a)
   path(`M0 -${r} L${len} -${r-6} V${r-6} L0 ${r} Z`,ink,2.4,bg)
   g.restore()
  }
  path('M229 405 H389 M250 405 L259 382 Q261 377 267 377 H351 Q357 377 359 382 L368 405',ink,2.5,bg)
  link(bx,by,a,L,22)
  link(ex,ey,Math.atan2(wy-ey,wx-ex),M,17)
  for(const [u,v,r] of [[bx,by,29],[ex,ey,23],[wx,wy,16]]){
   dot(u,v,r,bg,ink,2.5)
   dot(u,v,r*.39,bg,blue,2)
  }
  g.save();g.translate(wx,wy);g.rotate(angle)
  path('M16 -8 H34 V8 H16',ink,2.5,bg)
  for(const side of [-1,1]){
   g.save();g.scale(1,side)
   g.translate(34,7);g.rotate(.085*Math.cos(phase*2))
   path('M0 0 L21 21 H48 L55 14',ink,3.2)
   g.restore()
  }
  g.restore()
  star(x,y,16+2*Math.cos(phase*2))
  g.restore()
 }
}