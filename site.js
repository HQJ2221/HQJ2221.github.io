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


// Orbital surveyor. All positions in a 500-unit viewport.
function makeScene(canvas,ctx){
 const tau=Math.PI*2, sin=Math.sin, cos=Math.cos
 const ice='#8ffaff', rim='#bce8ff', ink='#081931'
 let seed=217
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 const stars=Array.from({length:370},()=>[random()*500,random()*500,random(),random()*tau])
 const clouds=Array.from({length:780},()=>[random()*620,random()*120,2+random()**3*45,random()])
 function paint(fill,stroke,width=1){
  if(fill){ctx.fillStyle=fill;ctx.fill()}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}
 }
 function oval(x,y,w,h,fill,line,lw){
  ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,tau);paint(fill,line,lw)
 }
 function rect(x,y,w,h,r,fill,line,lw){
  ctx.beginPath();ctx.roundRect(x,y,w,h,r);paint(fill,line,lw)
 }
 function path(d,fill,stroke,width){
  const p=new Path2D(d)
  if(fill){ctx.fillStyle=fill;ctx.fill(p)}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke(p)}
 }
 function local(x,y,a,fn){
  ctx.save();ctx.translate(x,y);ctx.rotate(a);fn();ctx.restore()
 }
 function grad(x,y,u,v,...colors){
  const g=ctx.createLinearGradient(x,y,u,v)
  colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c))
  return g
 }
 function glow(x,y,r,c){
  const g=ctx.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00')
  oval(x,y,r,r,g)
 }
 function sphere(x,y,r,...colors){
  const g=ctx.createRadialGradient(x-r*.48,y-r*.59,0,x,y,r)
  colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c))
  oval(x,y,r,r,g)
 }
 const metal=(a,b)=>grad(a,0,b,0,'#92baf6','#effaff','#c5e2ff','#6e98da','#345388')
 function spark(x,y,r,color){
  local(x,y,0,()=>{ctx.scale(r,r);path('M0 -1 Q.055 -.07 .72 0 Q.055 .07 0 1 Q-.055 .07 -.72 0 Q-.055 -.07 0 -1',color)})
 }
 function sky(t,light){
  glow(267,228,245,'#234bc555')
  glow(140,281,142,'#008ce932')
  for(const [x,y,v,p] of stars){
   const u=(x+500-t*(.7+v*1.7)%500)%500
   ctx.globalAlpha=(.6+.35*sin(p+t*.9))*Math.min(1,v+.17)
   oval(u,y,.25+v*.95,.25+v*.95,light?'#236abd':v>.65?'#f0fcff':'#78b2ff')
  }
  ctx.globalAlpha=1
  for(const [x,y,r] of [[200,70,7],[384,105,10],[405,311,6],[85,268,5],[142,350,8]]){
   spark(x,y,r*(1+.26*sin(t+x)),light?'#227ddd':'#e3ffff')
   glow(x,y,r*2,'#60bcff44')
  }
  // A distant ringed planet, its rear arc occluded by its sphere.
  local(112,117+3*sin(t*.28),-.35,()=>{
   glow(0,0,68,'#5887ff42')
   oval(0,0,53,10,null,'#77b3fe88',3)
   sphere(0,0,30,'#c2edff','#528eef','#18316f','#0e1a42')
   ctx.save();ctx.clip()
   for(let i=-25;i<30;i+=6)path('M-33 '+i+'q31 12 66 0',null,'#bddeff29',i%3?2:4)
   ctx.restore()
   ctx.beginPath();ctx.ellipse(0,0,53,10,0,0,Math.PI)
   paint(null,grad(-53,0,53,0,'#446eca','#a5ddff','#5583df'),3)
   ctx.beginPath();ctx.ellipse(0,0,59,13,0,0,Math.PI)
   paint(null,'#8dceffb0',.8)
  })
  const u=(t%10)/2.4
  if(u<1)local(465-u*240,30+u*130,-.5,()=>{
   ctx.globalAlpha=sin(u*Math.PI)
   rect(0,0,105,1.1,.5,grad(0,0,105,0,light?'#1d79de':'#e7fbff','#68bcff00'))
   glow(0,0,6,'#9beeff')
  })
  // Ocean horizon with thin atmospheric scattering and moving cloud bands.
  local(250,403,-.19,()=>{
   ctx.beginPath();ctx.arc(0,600,600,0,tau)
   ctx.shadowColor='#1d85ff';ctx.shadowBlur=canvas.width*.055
   paint(grad(0,0,0,120,'#76e8ff','#2161b9','#122f69','#07152b'),rim,2)
   ctx.shadowBlur=0;ctx.clip()
   for(const [x,y,w,v] of clouds){
    const a=(x+t*2)%620-310
    ctx.globalAlpha=.09+v*.2
    oval(a,y+a*a/1200+6*sin(a/27+y*.06),w,.35+v*1.6,v>.48?'#ceeeff':'#103781')
   }
   ctx.globalAlpha=1
   const g=ctx.createRadialGradient(0,600,500,0,600,600)
   g.addColorStop(0,'#071225');g.addColorStop(.8,'#10255355');g.addColorStop(.98,'#53baff66');g.addColorStop(1,'#efffff')
   rect(-300,0,600,150,0,g)
  })
  glow(147,432,60,'#a6edff80')
 }
 function joint(x,y,r){
  sphere(x,y,r,'#658ab8','#243960',ink)
  oval(x,y,r*.57,r*.57,'#142b51','#658ecd',1.5)
  oval(x,y,r*.26,r*.26,ice)
 }
 function link(x,y,u,v,w){
  const len=Math.hypot(u-x,v-y)
  local(x,y,Math.atan2(v-y,u-x)-Math.PI/2,()=>{
   rect(-w*.38,0,w*.76,len,5,ink)
   rect(-w/2,6,w,len-12,7,metal(-w/2,w/2),rim,.85)
   rect(-w/2,len-17,w,3,1,'#305385')
  })
 }
 function cube(t){
  // Rotate and depth-sort the six faces of the floating calibration target.
  const angle=t*.48+.34,tilt=.48+.15*sin(t*.66)
  const points=Array.from({length:8},(_,i)=>{
   const x=i&1?17:-17,y=i&2?17:-17,z=i&4?17:-17
   const a=x*cos(angle)-z*sin(angle),b=x*sin(angle)+z*cos(angle)
   return [a,y*cos(tilt)-b*sin(tilt),y*sin(tilt)+b*cos(tilt)]
  })
  glow(0,0,59,'#ffae4277')
  const faces=[[0,1,3,2],[4,5,7,6],[0,4,5,1],[2,6,7,3],[0,2,6,4],[1,3,7,5]]
  const depth=f=>f.reduce((s,i)=>s+points[i][2],0)
  for(const f of faces.sort((a,b)=>depth(a)-depth(b))){
   ctx.beginPath()
   for(const i of f)ctx.lineTo(points[i][0],points[i][1])
   ctx.closePath()
   paint(f.includes(0)&&f.includes(5)?'#ffed9bea':f.includes(6)&&f.includes(3)?'#fa8420aa':depth(f)>48?'#ffad43ee':'#ff7615a0','#fff3b9',1.3)
  }
 }

 function robot(t){
  const wave=sin(t*.95),reach=sin(t*.72)
  local(289+4*sin(t*.5),261+8*wave,-.14+.034*sin(t*.84),()=>{
   // Backpack, hips and two independently articulated propulsion pods.
   rect(8,-43,51,85,16,metal(8,59),rim)
   rect(51,-25,7,42,3,ink)
   for(let i=0;i<4;i++)rect(52,-20+i*9,4,4,1,ice)
   rect(-33,15,66,35,13,metal(-33,33),ink,3)
   for(const side of [-1,1]){
    const x=side*21
    local(x,40,side*-.21+.08*sin(t+side),()=>{
     joint(0,7,14)
     rect(-16,10,32,29,8,metal(-16,16),ink,2)
     rect(-12,32,24,13,3,ink)
     const l=24+4*sin(t*7+side)
     path('M-9 43 Q-9 56 0 '+(44+l)+' Q9 57 9 43Z',grad(0,44,0,44+l,'#caffff','#43cbff9a','#1e8bff00'))
     rect(-10,41,20,3,1,ice)
     glow(0,46,21,'#4aceff88')
    })
   }
   // Far arm and an open palm tracking the target.
   const ex=-75,ey=8-6*reach,wx=-117+4*reach,wy=-18-10*reach
   link(-38,-25,ex,ey,24);joint(ex,ey,14)
   link(ex,ey,wx,wy,25);joint(wx,wy,10)
   local(wx,wy,-.08+.1*reach,()=>{
    rect(-18,-11,36,11,5,metal(-18,18),rim)
    for(const side of [-1,1])local(side*15,-6,side*(.56+.14*reach),()=>{
     rect(-4,-17,8,18,4,metal(-4,4),ink)
     rect(-3,-21,6,6,2,ice)
    })
    path('M-9 -12L-26 -55H26L9 -12Z',grad(0,-12,0,-54,'#55f8ff80','#36bcff00'))
    oval(0,-13,10,2,ice)
    for(let k=0;k<2;k++)oval(0,-25-k*7,15+k*4,3+k,null,'#91fcff99')
    local(0,-60+4*cos(t*1.4),.11,()=>cube(t))
   })
   // Ceramic torso with inset instrument panel.
   joint(-43,-22,17)
   rect(-25,-63,50,32,9,ink)
   path('M-45 -29Q-45 -47 -20 -47H24Q47 -46 44 -19L35 27Q32 40 14 40H-21Q-35 39 -38 24Z',grad(-30,-36,40,32,'#5987c6','#ebfaff','#92b9e6','#34598c'),rim,1.6)
   rect(-32,-21,51,36,9,'#233f68','#96c7f6',2)
   rect(-28,-17,43,28,7,ink)
   local(-12,-3,-.46,()=>{
    oval(0,0,7,7,'#64b6ff')
    oval(0,0,12,3,null,ice,1.4)
   })
   rect(2,-7,7,2,1,'#ffbb57');rect(2,-2,7,2,1,ice)
   for(let k=0;k<4;k++)rect(-21+k*9,24,5,3,1,'#2a5389')
   // Near arm.
   const armY=10+6*cos(t*.84)
   link(45,-18,76,armY,27);joint(46,-21,19);joint(76,armY,14)
   link(76,armY,87,54+armY,28)
   local(87,54+armY,-.2,()=>{
    joint(0,0,10)
    for(const side of [-1,1])local(side*5,4,-side*.42,()=>{
     rect(-4,0,8,16,3,metal(-4,4),ink)
     rect(-4,14,8,5,2,ice)
    })
   })
   local(-6,-93,-.09+.055*wave,()=>{
    const tilt=.17*sin(t*1.4)
    local(38,-42,tilt,()=>{
     rect(-2,-33,4,38,2,metal(-2,2))
     oval(0,-34,6,6,'#ffb349','#fff6d8',1.5)
     glow(0,-34,16,'#ffc15f99')
    })
    rect(-79,-18,23,49,10,'#376aa7',rim)
    rect(-70,-54,144,113,46,grad(-30,-52,18,62,'#fcffff','#c5e6ff','#7ea6e2','#294776'),rim,2)
    rect(-68,-37,124,81,34,'#294572','#d1efff',1.6)
    rect(-66,-35,119,76,32,grad(0,-35,0,41,'#264576','#061124','#0b213d'),'#09182e',2)
    path('M-58 -12Q-53 -34 -29 -32L13 -32Q-43 -27 -58 -12','#b9eaff40')
    rect(-45,48,46,3,1.5,'#4c6991')
    const blink=Math.min(1,Math.abs((t+2)%5-2.5)*11)
    for(const x of [-38,-3]){
     glow(x,5,20,'#28daff58')
     rect(x-5,6-11*blink+2*reach,10,3+22*blink,5,'#7affff')
    }
    oval(64,6,17,27,'#183668',ink,2)
    oval(69,5,15,24,metal(52,83),rim)
    oval(72,5,8,16,'#2a5285',ink,1.5)
    oval(73,5,4,11,ice)
    for(let n=0;n<3;n++)rect(2+8*n,-48,5,3,1,'#5c85b1')
   })
  })
 }
 return function draw(t,light){
  const s=canvas.width
  ctx.clearRect(0,0,s,s)
  ctx.save();ctx.scale(s/500,s/500)
  sky(t,light)
  robot(t)
  ctx.globalCompositeOperation='destination-in'
  const fade=ctx.createRadialGradient(250,250,184,250,250,250)
  fade.addColorStop(0,'#000');fade.addColorStop(1,'#0000')
  ctx.fillStyle=fade;ctx.fillRect(0,0,500,500)
  ctx.restore()
 }
}
