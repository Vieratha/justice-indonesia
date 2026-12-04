import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Icon, type IconName } from './Icon'
import { PrototypeTag } from './PrototypeTag'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'chrome'

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-brass-deep text-on-accent shadow-sm hover:bg-accent-hover',
  secondary: 'border border-ink/30 bg-paper text-ink hover:bg-beige-dark',
  ghost: 'text-ink hover:bg-beige-dark',
  danger: 'bg-burgundy text-paper hover:brightness-110',
  // For dark chrome (top bar, title screen)
  chrome: 'border border-bone-muted/50 text-bone hover:bg-olive-light',
}

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant
  size?: 'sm' | 'md'
  icon?: IconName
  /** Marks the action as unfinished: shows a visible PROTOTIPE tag. */
  prototype?: boolean | string
  children?: ReactNode
}

export function Button({ variant = 'secondary', size = 'md', icon, prototype, className = '', children, type = 'button', ...rest }: Props) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${size === 'sm' ? 'px-2.5 py-1 text-sm' : 'px-4 py-2'} ${VARIANTS[variant]} ${className}`}
      {...rest}
    >
      {icon && <Icon name={icon} className="h-4 w-4" />}
      {children}
      {prototype && <PrototypeTag note={typeof prototype === 'string' ? prototype : undefined} />}
    </button>
  )
}
