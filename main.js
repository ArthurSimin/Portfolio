const themes = ['light','sunset','dark']
const names = ['Day','Sunset','Night']
let index = 2
try { if (themes.includes(localStorage.sketchSky)) index = themes.indexOf(localStorage.sketchSky) } catch {}
const sky = AsciiSky.mountSky(document.querySelector('canvas'),{assets:'./sky',theme:themes[index]})
const toggle = document.querySelector('#theme')
function update(){
  document.body.dataset.sky = themes[index]
  toggle.title = names[index]+' sky · Switch to '+names[(index+1)%3]
  toggle.setAttribute('aria-label',toggle.title)
  sky.setTheme(themes[index])
}
update()
toggle.onclick = () => {
  index = (index+1)%3
  update()
  try { localStorage.sketchSky = themes[index] } catch {}
}
sky.ready.catch(()=>{ toggle.hidden = true })
const cube = document.querySelector('.cube')
const icon = cube.querySelector('img')
let angle = 0
const particleLayer = document.createElement('div')
particleLayer.className = 'cube-particles'
particleLayer.setAttribute('aria-hidden', 'true')
cube.prepend(particleLayer)

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
let jumping = false
let groundX = 0
let direction = 1

// Use Geometry Dash's square.png with the dragEffect.plist size and lifetime ranges.
function emitCubeParticle(offsetX) {
  if (jumping || reducedMotion.matches || !cube.isConnected) return
  const position = icon.getBoundingClientRect()
  const origin = cube.getBoundingClientRect()
  const particle = document.createElement('i')
  const size = icon.offsetWidth * (0.035 + Math.random() * 0.095)
  const lifetime = 220 + Math.random() * 280
  const x = offsetX + (direction > 0 ? -size : icon.offsetWidth) + Math.random() * 5 - 2
  const y = position.bottom - origin.top - size - Math.random() * 12
  const travel = -direction * (35 + Math.random() * 60)
  particle.style.cssText = `left:${x}px;top:${y}px;width:${size}px;height:${size}px`
  particleLayer.append(particle)
  const motion = particle.animate([
    {transform: 'translate(0,0) scale(1)', opacity: .9},
    {transform: `translate(${travel * .55}px,-9px) scale(.85)`, opacity: .8},
    {transform: `translate(${travel}px,8px) scale(0)`, opacity: 0}
  ], {duration: lifetime, easing: 'linear'})
  motion.onfinish = () => particle.remove()
}

function moveCube(delta) {
  if (jumping || reducedMotion.matches) return
  const nextX = Math.max(-55, Math.min(55, groundX + delta))
  if (nextX === groundX) return
  const previousX = groundX
  direction = Math.sign(nextX - previousX)
  groundX = nextX
  icon.style.transform = `translateX(${groundX}px) rotate(${angle}deg)`
  // Sample the distance traveled, even when a drag arrives in a single event.
  const steps = Math.ceil(Math.abs(nextX - previousX) / 5)
  const baseX = icon.getBoundingClientRect().left - cube.getBoundingClientRect().left - groundX
  for (let step = 0; step < steps; step++) {
    emitCubeParticle(baseX + previousX + (nextX - previousX) * step / steps)
  }
}

cube.addEventListener('keydown', event => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
  event.preventDefault()
  moveCube(event.key === 'ArrowRight' ? 12 : -12)
})

let dragX = null
let dragged = false
cube.addEventListener('pointerdown', event => {
  dragX = event.clientX
  dragged = false
  cube.setPointerCapture(event.pointerId)
})
cube.addEventListener('pointermove', event => {
  if (dragX === null || jumping) return
  const delta = event.clientX - dragX
  if (Math.abs(delta) < 4) return
  dragged = true
  moveCube(delta)
  dragX = event.clientX
})
cube.addEventListener('pointerup', () => { dragX = null })
cube.addEventListener('pointercancel', () => { dragX = null })

cube.onclick = () => {
  if (dragged) { dragged = false; return }
  if (reducedMotion.matches || jumping) return
  // Half a turn at the community-measured 415 degrees per second.
  const frames = Array.from({length: 33}, (_, i) => {
    const t = i / 32
    const height = 4 * t * (1 - t) * 125
    return {transform: `translate(${groundX}px,-${height}px) rotate(${angle + 180*t}deg)`}
  })
  const jump = icon.animate(frames, {duration: 180000 / 415, easing: 'linear'})
  jumping = true
  particleLayer.replaceChildren()
  jump.onfinish = () => { jumping = false }
  angle = (angle + 180) % 360
  icon.style.transform = `translateX(${groundX}px) rotate(${angle}deg)`
}

// Each frame is a separate pen pass. Draw in CSS pixels so the stroke
// stays fine even when a project wraps onto another line.
const svgNS = 'http://www.w3.org/2000/svg'
function inkFrame(width, height, seed) {
  const jitter = amount => {
    seed = (seed * 16807) % 2147483647
    return Math.round((seed / 2147483647 - .5) * amount * 10) / 10
  }
  const w = width - 2, h = height - 2
  const r = Math.min(10, h / 5)
  let path = 'M ' + r + ' 2'
  for (const [x,y,dx,dy,length] of [
    [2,2,1,0,w-2], [w,2,0,1,h-2], [w,h,-1,0,w-2], [2,h,0,-1,h-2]
  ]) {
    const count = Math.ceil(length / 26)
    for (let i=1; i<=count; i++) {
      const t = (length-2*r)*i/count + r
      path += ' L'+(x+dx*t+jitter(3))+' '+(y+dy*t+jitter(3))
    }
    const a = x+dx*length, b = y+dy*length
    path += ' Q'+(a+jitter(7))+' '+(b+jitter(7))+' '+(a-dy*r)+' '+(b+dx*r)
  }
  return path+' Z'
}
const outlineObserver = new ResizeObserver(entries => {
  for (const {target} of entries) {
    const w = target.offsetWidth, h = target.offsetHeight
    const drawing = target.querySelector('.drawing')
    drawing.replaceChildren()
    for(let i=0;i<3;i++){
      const frame = document.createElementNS(svgNS,'path')
      frame.setAttribute('d',inkFrame(w,h, 37413*(i+1)+w+h))
      drawing.append(frame)
    }
    const scratch = document.createElementNS(svgNS,'path')
    scratch.setAttribute('d',`M5 6 Q13 1 ${w*.63} 4 M${w-5} ${h-13} Q${w+1} ${h+2} ${w*.62} ${h-4} M8 ${h-4} l27 1`)
    scratch.setAttribute('class','scratch')
    drawing.append(scratch)
  }
})
document.querySelectorAll('.social a, #theme, .projects a').forEach(control=>{
  const drawing = document.createElementNS(svgNS,'svg')
  drawing.setAttribute('aria-hidden','true')
  drawing.setAttribute('class','drawing')
  control.prepend(drawing)
  outlineObserver.observe(control)
})
