import type { MouseEventHandler, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import './Button.css'

interface Props {
  variant?: 'primary' | 'secondary'
  size?: 'normal' | 'small' | 'large'
  /** Renders a link (an <a>) when given; otherwise a real <button>. */
  to?: string
  type?: 'button' | 'submit'
  disabled?: boolean
  attention?: boolean
  ariaLabel?: string
  onClick?: MouseEventHandler<HTMLElement>
  children: ReactNode
}

export function Button({
  variant = 'primary',
  size = 'normal',
  to,
  type = 'button',
  disabled = false,
  attention = false,
  ariaLabel,
  onClick,
  children,
}: Props) {
  const className = [
    'btn',
    `btn--${variant}`,
    size !== 'normal' && `btn--${size}`,
    attention && 'btn--attention',
    disabled && 'btn--disabled',
  ]
    .filter(Boolean)
    .join(' ')

  if (to && !disabled) {
    return (
      <Link className={className} to={to} aria-label={ariaLabel} onClick={onClick}>
        {children}
      </Link>
    )
  }
  return (
    <button
      className={className}
      type={type}
      aria-label={ariaLabel}
      aria-disabled={disabled || undefined}
      onClick={disabled ? undefined : onClick}
    >
      {children}
    </button>
  )
}
