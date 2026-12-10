import type { ElementType, ReactNode } from 'react'
import './Arch.css'

export type ArchShape = 'card' | 'tile' | 'step' | 'badge' | 'mini'

interface Props {
  /** The Sidi Bou Said arch, in the five sizes the interface uses. */
  shape: ArchShape
  as?: ElementType
  className?: string
  children?: ReactNode
  [attribute: string]: unknown
}

/** A box with an arched top. The signature shape of Paylens. */
export function Arch({ shape, as: Tag = 'div', className, children, ...rest }: Props) {
  return (
    <Tag className={['arch', `arch--${shape}`, className].filter(Boolean).join(' ')} {...rest}>
      {children}
    </Tag>
  )
}
