import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Arch } from './Arch'
import './DetailSection.css'

interface Props {
  number: number
  title: string
  rows: [label: string, value: ReactNode][]
  attention?: boolean
  edit?: { to: string; label: string }
  /** Shown under the rows, like the bank account form. */
  children?: ReactNode
}

export function DetailSection({ number, title, rows, attention = false, edit, children }: Props) {
  return (
    <div className="detail">
      <Arch shape="badge" className={attention ? 'detail__badge detail__badge--attention' : 'detail__badge'}>
        {number}
      </Arch>
      <div className="detail__body">
        <div className="detail__head">
          <b>{title}</b>
          {edit && <Link to={edit.to}>{edit.label}</Link>}
        </div>
        {rows.map(([label, value]) => (
          <div key={label} className="detail__row">
            <span className="detail__label">{label}</span>
            <span>{value}</span>
          </div>
        ))}
        {children}
      </div>
    </div>
  )
}
