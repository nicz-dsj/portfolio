'use client'
import gsap from 'gsap'
import Lenis from '@studio-freight/lenis'

export function initScroll() {
  const lenis = new Lenis({
    duration: 1.1,
    smoothWheel: true,
    lerp: 0.1,
  })
  
  gsap.ticker.add((time) => {
    lenis.raf(time * 1000)
  })
  gsap.ticker.lagSmoothing(0)

  return lenis
}