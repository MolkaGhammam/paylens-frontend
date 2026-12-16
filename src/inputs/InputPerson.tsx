import { useTranslation } from 'react-i18next'
import { StatusPill } from '../components/StatusPill'
import { formatDayMonth } from '../i18n/dates'
import { InputPanel } from './InputPanel'
import { InputValue } from './InputValue'
import type { InputRow, PayInput, PayItem } from './inputs'

interface Props {
  person: InputRow
  items: PayItem[]
  locked: boolean
  /** undefined: closed; null: adding; an input: editing it. */
  open: PayInput | null | undefined
  onOpen: (editing: PayInput | null) => void
  onSave: (input: PayInput) => void
  onRemove: (input: PayInput) => void
  onClose: () => void
}

/** One employee: their inputs, each on its own line, and the panel to add or edit one. */
export function InputPerson({ person, items, locked, open, onOpen, onSave, onRemove, onClose }: Props) {
  const { t } = useTranslation()
  const taken = person.inputs.map((i) => i.itemCode)
  const canAdd = !locked && taken.length < items.length
  const unitOf = (input: PayInput) => items.find((i) => i.code === input.itemCode)?.unit ?? 'AMOUNT'
  const tag = person.leavesOn
    ? t('inputs.leaves', { date: formatDayMonth(t, person.leavesOn) })
    : person.joinedOn && t('inputs.joined', { date: formatDayMonth(t, person.joinedOn) })
  const add = (
    <button
      type="button"
      className="inputs__link"
      aria-label={`${t('inputs.add')} ${person.fullName}`}
      onClick={() => onOpen(null)}
    >
      {t('inputs.add')}
    </button>
  )
  const slot = (
    <span className="inputs__link inputs__link--slot" aria-hidden="true">
      {t('inputs.add')}
    </span>
  )

  return (
    <div className="inputs__person">
      <div className="inputs__row">
        <div className="inputs__who">
          <span>{person.fullName}</span>
          {tag && <StatusPill tone="neutral">{tag}</StatusPill>}
        </div>
        <div className="inputs__lines">
          {person.inputs.map((input, index) => (
            <div key={input.itemCode} className="inputs__line">
              <span className="inputs__label">{t(`inputs.item.${input.itemCode}`)}</span>
              <b className="inputs__amount">
                <InputValue unit={unitOf(input)} value={input.value} />
              </b>
              {!locked && (
                <button
                  type="button"
                  className="inputs__link"
                  aria-label={`${t('inputs.edit')} ${person.fullName} ${t(`inputs.item.${input.itemCode}`)}`}
                  onClick={() => onOpen(input)}
                >
                  {t('inputs.edit')}
                </button>
              )}
              {canAdd && (index === person.inputs.length - 1 ? add : slot)}
            </div>
          ))}
          {person.inputs.length === 0 && (
            <div className="inputs__line">
              <span className="inputs__label inputs__none">—</span>
              {canAdd && add}
            </div>
          )}
        </div>
      </div>
      {open !== undefined && (
        <InputPanel
          items={items.filter((item) => !taken.includes(item.code) || item.code === open?.itemCode)}
          editing={open}
          onSave={onSave}
          onRemove={() => open && onRemove(open)}
          onClose={onClose}
        />
      )}
    </div>
  )
}
