import { motion, useReducedMotion } from 'motion/react'

import { DasharrWordmark } from '@/components/brand/DasharrMark'
import { scaleIn } from '@/lib/motion'

interface AuthShellProps {
  title: string
  description: string
  children: React.ReactNode
  footer?: React.ReactNode
}

export function AuthShell({ title, description, children, footer }: AuthShellProps) {
  const reduced = useReducedMotion()

  return (
    <div className="auth-canvas flex min-h-dvh flex-col items-center pl-[max(1rem,env(safe-area-inset-left,0px))] pr-[max(1rem,env(safe-area-inset-right,0px))] pb-[max(2.5rem,env(safe-area-inset-bottom,0px))] pt-[max(2.5rem,env(safe-area-inset-top,0px))]">
      <motion.div
        className="relative z-10 my-auto w-full max-w-md"
        initial={reduced ? false : scaleIn.initial}
        animate={scaleIn.animate}
      >
        <div className="mb-8 flex justify-center">
          <DasharrWordmark />
        </div>
        <div className="panel relative overflow-hidden rounded-[var(--radius-2xl)] border-[var(--color-border-strong)] p-7 shadow-[var(--elevation-lg)] sm:p-8">
          <span
            className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-[var(--color-primary)]"
            aria-hidden="true"
          />
          <h1 className="font-display text-[1.75rem] font-bold tracking-tight text-[var(--color-foreground)]">
            {title}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[var(--color-muted-foreground)]">
            {description}
          </p>
          <div className="mt-6">{children}</div>
        </div>
        {footer ? <div className="mt-6 text-center">{footer}</div> : null}
      </motion.div>
    </div>
  )
}
