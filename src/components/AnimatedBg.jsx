import { useEffect, useRef } from 'react'

// Toon emojis that float around the background
const TOON_EMOJIS = ['🦁','🎬','🌍','🎨','🌀','🎭','🎪','🦊','🐉','🦋','🌟','🎵','🎪','🎠','🌈']

export default function AnimatedBg({ variant = 'default' }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    let W, H, animId
    let particles = [], toons = [], orbs = []

    const VARIANTS = {
      default: [
        { x:0.15, y:0.2,  r:0.38, color:[212,98,26],  sx:0.00018, sy:0.00015 },
        { x:0.82, y:0.72, r:0.42, color:[139,92,246],  sx:0.00014, sy:0.00012 },
        { x:0.5,  y:0.45, r:0.30, color:[232,168,50],  sx:0.00022, sy:0.00018 },
        { x:0.88, y:0.15, r:0.26, color:[212,98,26],   sx:0.00016, sy:0.00020 },
        { x:0.08, y:0.88, r:0.30, color:[139,92,246],  sx:0.00020, sy:0.00016 },
      ],
      watch: [
        { x:0.5,  y:0.5,  r:0.6,  color:[18,13,26],   sx:0.0001, sy:0.0001 },
        { x:0.2,  y:0.8,  r:0.25, color:[139,92,246],  sx:0.00012, sy:0.00010 },
        { x:0.9,  y:0.2,  r:0.20, color:[212,98,26],   sx:0.00015, sy:0.00012 },
      ],
      upload: [
        { x:0.5,  y:0.3,  r:0.40, color:[16,185,129],  sx:0.00018, sy:0.00015 },
        { x:0.2,  y:0.7,  r:0.30, color:[139,92,246],  sx:0.00014, sy:0.00012 },
        { x:0.8,  y:0.6,  r:0.25, color:[232,168,50],  sx:0.00020, sy:0.00018 },
      ]
    }

    const activeOrbs = VARIANTS[variant] || VARIANTS.default

    function resize() {
      W = canvas.width  = window.innerWidth
      H = canvas.height = window.innerHeight
      orbs = activeOrbs.map(o => ({ ...o }))
      particles = Array.from({ length: 55 }, () => ({
        x: Math.random() * W, y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.8 + 0.4,
        color: [[212,98,26],[232,168,50],[139,92,246]][Math.floor(Math.random()*3)],
        alpha: Math.random() * 0.35 + 0.1
      }))
      toons = Array.from({ length: 8 }, (_, i) => ({
        emoji: TOON_EMOJIS[i % TOON_EMOJIS.length],
        x: Math.random() * W, y: Math.random() * H,
        size: Math.random() * 22 + 16,
        vx: (Math.random() - 0.5) * 0.3, vy: (Math.random() - 0.5) * 0.3,
        alpha: Math.random() * 0.12 + 0.04,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.008
      }))
    }

    let t = 0
    function draw() {
      ctx.clearRect(0, 0, W, H)
      t++

      // Animated gradient orbs
      orbs.forEach((o, i) => {
        const ox = (o.x + Math.sin(t * o.sx * 1000 + i * 1.2) * 0.12) * W
        const oy = (o.y + Math.cos(t * o.sy * 800  + i * 0.9) * 0.10) * H
        const radius = o.r * Math.min(W, H)
        const g = ctx.createRadialGradient(ox, oy, 0, ox, oy, radius)
        g.addColorStop(0, `rgba(${o.color.join(',')},0.13)`)
        g.addColorStop(0.5, `rgba(${o.color.join(',')},0.05)`)
        g.addColorStop(1, `rgba(${o.color.join(',')},0)`)
        ctx.beginPath()
        ctx.arc(ox, oy, radius, 0, Math.PI * 2)
        ctx.fillStyle = g
        ctx.fill()
      })

      // Film strip decorations (thin horizontal lines with dots)
      if (variant !== 'watch') {
        ctx.globalAlpha = 0.04
        for (let f = 0; f < 3; f++) {
          const fy = (H * 0.25 * f + t * 0.15 * (f % 2 === 0 ? 1 : -1)) % H
          ctx.strokeStyle = `rgb(232,168,50)`
          ctx.lineWidth = 1
          ctx.setLineDash([12, 8])
          ctx.beginPath()
          ctx.moveTo(0, fy)
          ctx.lineTo(W, fy)
          ctx.stroke()
          ctx.setLineDash([])
        }
        ctx.globalAlpha = 1
      }

      // Particle connections
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x
          const dy = particles[i].y - particles[j].y
          const d = Math.sqrt(dx * dx + dy * dy)
          if (d < 130) {
            ctx.beginPath()
            ctx.moveTo(particles[i].x, particles[i].y)
            ctx.lineTo(particles[j].x, particles[j].y)
            ctx.strokeStyle = `rgba(139,92,246,${0.08 * (1 - d / 130)})`
            ctx.lineWidth = 0.5
            ctx.stroke()
          }
        }
      }

      // Particles
      particles.forEach(p => {
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(${p.color.join(',')},${p.alpha})`
        ctx.fill()
        p.x += p.vx; p.y += p.vy
        if (p.x < 0 || p.x > W) p.vx *= -1
        if (p.y < 0 || p.y > H) p.vy *= -1
      })

      // Floating toon emojis
      toons.forEach(toon => {
        ctx.save()
        ctx.globalAlpha = toon.alpha
        ctx.translate(toon.x, toon.y)
        ctx.rotate(toon.rot)
        ctx.font = `${toon.size}px serif`
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(toon.emoji, 0, 0)
        ctx.restore()
        toon.x += toon.vx; toon.y += toon.vy
        toon.rot += toon.rotSpeed
        if (toon.x < -50) toon.x = W + 50
        if (toon.x > W + 50) toon.x = -50
        if (toon.y < -50) toon.y = H + 50
        if (toon.y > H + 50) toon.y = -50
      })

      animId = requestAnimationFrame(draw)
    }

    window.addEventListener('resize', resize)
    resize()
    draw()

    return () => {
      window.removeEventListener('resize', resize)
      cancelAnimationFrame(animId)
    }
  }, [variant])

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed', inset: 0, zIndex: 0,
        pointerEvents: 'none', display: 'block'
      }}
    />
  )
}
