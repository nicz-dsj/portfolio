'use client'

import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'

export default function AsciiIntro({ onFinish }: { onFinish?: () => void }) {
  const containerRef = useRef<HTMLPreElement>(null)
  const [phase, setPhase] = useState<'intro' | 'waiting' | 'explosion' | 'fall'>('intro')
  const [displayedText, setDisplayedText] = useState('')

  const asciiText = `
                                              __    _____      .__  .__        
  _____   ____   ____   ______   ____________/  |__/ ____\\____ |  | |__| ____  
 /     \\ /  _ \\ /    \\  \\____ \\ /  _ \\_  __ \\   __\\   __\\/  _ \\|  | |  |/  _ \\ 
|  Y Y  (  <_> )   |  \\ |  |_> >  <_> )  | \\/|  |  |  | (  <_> )  |_|  (  <_> )
|__|_|  /\\____/|___|  / |   __/ \\____/|__|   |__|  |__|  \\____/|____/__|\\____/ 
      \\/            \\/  |__|                                                   
`

  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    const chars = Array.from(container.querySelectorAll('span'))

    // position initiale aléatoire
    chars.forEach((char) => {
      const x = (Math.random() - 0.5) * window.innerWidth * 2
      const y = (Math.random() - 0.5) * window.innerHeight * 2
      gsap.set(char, { x, y, opacity: 0 })
    })

    gsap.to(chars, {
      x: 0,
      y: 0,
      opacity: 1,
      ease: 'power3.out',
      duration: 4,
      stagger: { amount: 2, from: 'random' },
      onComplete: () => {
        setPhase('waiting')
        chars.forEach((char) => {
          gsap.to(char, {
            x: `+=${Math.random() * 3 - 1.5}`,
            y: `+=${Math.random() * 3 - 1.5}`,
            repeat: -1,
            yoyo: true,
            duration: 2 + Math.random() * 2,
            ease: 'sine.inOut',
          })
        })
      },
    })
  }, [])

  useEffect(() => {
    if (phase !== 'waiting') return
    const container = containerRef.current
    if (!container) return
    const chars = Array.from(container.querySelectorAll('span'))

    const handleClick = () => {
      setPhase('explosion')
      const container = containerRef.current
      if (!container) return

      const chars = Array.from(container.querySelectorAll('span'))
      gsap.killTweensOf(chars)

      gsap.to(chars, {
        opacity: 0,
        y: '-=30',
        duration: 0.8,
        ease: 'power2.inOut',
        stagger: { amount: 0.4, from: 'center' },
      })

      setTimeout(() => {
        const asciiSymbols = ['#', '@', '%', '&', '*', '+', '=', '-', '?', '!', '$', '.', ',', ':', ';']
        const multiplier = 6
        const totalToGenerate = Math.min(chars.length * (multiplier - 1), 1200)
        const newChars: HTMLSpanElement[] = []

        const explosionLayer = document.createElement('div')
        Object.assign(explosionLayer.style, {
          position: 'fixed',
          left: '0',
          top: '0',
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
          overflow: 'hidden',
          zIndex: '9999',
          contain: 'layout style paint',
          willChange: 'transform',
        })
        document.body.appendChild(explosionLayer)

        const allChars: HTMLSpanElement[] = []

        chars.forEach((char) => {
          const clone = char.cloneNode(true) as HTMLSpanElement
          clone.style.position = 'fixed'
          clone.style.left = '50%'
          clone.style.top = '50%'
          clone.style.willChange = 'transform'
          explosionLayer.appendChild(clone)
          allChars.push(clone)
        })

        let created = 0
        const batchSize = 60
        const createBatch = () => {
          for (let i = 0; i < batchSize && created < totalToGenerate; i++, created++) {
            const span = document.createElement('span')
            span.textContent = asciiSymbols[Math.floor(Math.random() * asciiSymbols.length)]
            span.className =
              'fixed inline-block text-[13px] leading-[13px] text-[#b8e994] opacity-60 select-none pointer-events-none'
            span.style.left = '50%'
            span.style.top = '50%'
            span.style.willChange = 'transform'
            explosionLayer.appendChild(span)
            newChars.push(span)
            allChars.push(span)
          }
          if (created < totalToGenerate) {
            requestAnimationFrame(createBatch)
          } else {
            startExplosion(allChars, explosionLayer)
          }
        }
        requestAnimationFrame(createBatch)
      }, 800)

      const startExplosion = (allChars: HTMLSpanElement[], explosionLayer: HTMLDivElement) => {
        const cx = window.innerWidth / 2
        const cy = window.innerHeight / 2
        const spreadX = window.innerWidth * 1.2
        const spreadY = window.innerHeight * 0.9

        allChars.forEach((char) => {
          const angle = Math.random() * Math.PI * 2
          const dist = Math.random() * 0.8 + 0.2
          const dx = Math.cos(angle) * spreadX * dist
          const dy = Math.sin(angle) * spreadY * dist * 0.6
          const rot = (Math.random() - 0.5) * 1080

          gsap.to(char, {
            x: dx,
            y: dy,
            rotation: rot,
            opacity: 0.9,
            force3D: true,
            ease: 'power4.out',
            duration: 2 + Math.random() * 0.8,
          })

          gsap.to(char, {
            y: window.innerHeight + Math.random() * 200,
            rotation: rot + (Math.random() - 0.5) * 180,
            opacity: 0.7 + Math.random() * 0.2,
            force3D: true,
            ease: 'power1.inOut',
            duration: 5 + Math.random() * 3,
            delay: 2.3 + Math.random() * 0.8,
          })
        })

        setTimeout(() => {
          explosionLayer.remove()
        }, 9500)

        setTimeout(() => {
          setPhase('fall')

          const groundY = window.innerHeight + 40

          allChars.forEach((char) => {
            const fallDuration = 8
            const randomOffset = Math.random() * 0.3

            gsap.to(char, {
              x: (Math.random() - 0.5) * window.innerWidth * 0.2,
              y: groundY + Math.random() * 80,
              opacity: 0.8,
              ease: 'power1.inOut',
              duration: fallDuration + randomOffset,
              force3D: true,
            })
          })

          const fullText =
            '> Bienvenue -.-, le site est actuellement en développement...\n> N\'hésitez pas à revenir plus tard pour découvrir mon portfolio !'

          let index = 0

          setDisplayedText('')

          const interval = setInterval(() => {
            if (index < fullText.length) {
              const nextChar = fullText.charAt(index)
              setDisplayedText((prev) => prev + nextChar)
              index++
            } else {
              clearInterval(interval)

              gsap.to(container, {
                opacity: 0,
                duration: 1,
                ease: 'power1.out',
                onComplete: () => {
                  onFinish?.()
                },
              })
            }
          }, 80)
        }, 2500)
      }
    }

    window.addEventListener('click', handleClick)
    return () => window.removeEventListener('click', handleClick)
  }, [phase])

  return (
    <div className="fixed inset-0 bg-[#0a0a0a] border-8 border-[#f8f1d0] flex items-center justify-center overflow-hidden">
      <pre
        ref={containerRef}
        className="font-mono text-[13px] leading-[13px] select-none text-[#b8e994] transition-opacity duration-1000"
        style={{
          whiteSpace: 'pre',
          textAlign: 'center',
          filter: 'blur(0.3px)',
          pointerEvents: phase === 'waiting' ? 'auto' : 'none',
        }}
      >
        {asciiText.split('').map((char, i) =>
          char === '\n' ? (
            <br key={i} />
          ) : (
            <span key={i} style={{ display: 'inline-block' }}>
              {char}
            </span>
          )
        )}
      </pre>

      {phase === 'waiting' && (
        <div className="absolute bottom-6 text-[#b8e994]/70 text-xs tracking-widest animate-pulse">
          Cliquez pour accéder à mon portfolio
        </div>
      )}

      {phase === 'fall' && (
        <div className="absolute bottom-12 left-12 text-[#b8e994] font-mono text-md text-left whitespace-pre-wrap">
          {displayedText}
          <span className="animate-pulse">▌</span>
        </div>
      )}
    </div>
  )
}