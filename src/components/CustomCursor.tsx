'use client'

import { useEffect, useRef } from 'react'
import gsap from 'gsap'

export default function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement>(null)
  const followerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const cursor = cursorRef.current
    const follower = followerRef.current
    if (!cursor || !follower) return

    gsap.set([cursor, follower], { xPercent: -50, yPercent: -50 })

    const moveCursorX = gsap.quickTo(cursor, 'x', { duration: 0.3, ease: 'power3.out' })
    const moveCursorY = gsap.quickTo(cursor, 'y', { duration: 0.3, ease: 'power3.out' })
    const moveFollowerX = gsap.quickTo(follower, 'x', { duration: 0.3, ease: 'power3.out' })
    const moveFollowerY = gsap.quickTo(follower, 'y', { duration: 0.3, ease: 'power3.out' })

    const move = (e: MouseEvent) => {
      moveCursorX(e.clientX)
      moveCursorY(e.clientY)
      moveFollowerX(e.clientX)
      moveFollowerY(e.clientY)
    }

    window.addEventListener('mousemove', move)
    return () => window.removeEventListener('mousemove', move)
  }, [])

  return (
    <>
      <div
        ref={cursorRef}
        className="pointer-events-none fixed top-0 left-0 z-[9999] w-[4px] h-[4px] rounded-full bg-white mix-blend-difference"
        style={{
          willChange: 'transform',
          backfaceVisibility: 'hidden',
        }}
      />
      
      <div
        ref={followerRef}
        className="pointer-events-none fixed top-0 left-0 z-[9998] w-[40px] h-[40px] rounded-full border border-white/50 mix-blend-difference"
        style={{
          willChange: 'transform',
          backfaceVisibility: 'hidden',
        }}
      />
    </>
  )
}
