export const spring = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 38,
  mass: 0.85,
}

export const softSpring = {
  type: 'spring' as const,
  stiffness: 320,
  damping: 30,
}

export const snappySpring = {
  type: 'spring' as const,
  stiffness: 480,
  damping: 36,
  mass: 0.72,
}

/** Custom easing — cubic-bezier(0.22, 1, 0.36, 1) */
export const easeOutExpo = [0.22, 1, 0.36, 1] as const

export const fadeUp = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
}

export const pageTransition = {
  initial: { opacity: 0 },
  animate: {
    opacity: 1,
    transition: { duration: 0.18, ease: easeOutExpo },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.1, ease: easeOutExpo },
  },
}

export const staggerContainer = {
  animate: {
    transition: { staggerChildren: 0, delayChildren: 0 },
  },
}

export const staggerItem = {
  initial: { opacity: 1 },
  animate: {
    opacity: 1,
    transition: { duration: 0.16, ease: easeOutExpo },
  },
}

export const scaleIn = {
  initial: { opacity: 0, y: 6 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.22, ease: easeOutExpo },
  },
}
