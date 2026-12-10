import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Arch } from './Arch'
import './DetailSection.css'

interface Props {
  number: number
  title: string
  rows: [label: string, value: ReactNode][]
  /** A warm badge, for a section that is missing information. */
  attention?: boolean
  edit?: { to: string; label: string }
}

/** One numbered block of a details card: an arch badge, a title, and label/value rows. */
export function DetailSection({ number, title, rows, attention = false, edit }: Props) {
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
      </div>
    </div>
  )
}
