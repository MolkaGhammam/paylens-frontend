import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '../components/Button'
import { Field } from '../components/Field'
import { InputValue } from './InputValue'
import {
  validateInput,
  type CorrectionRow,
  type InputError,
  type ItemCode,
  type PayInput,
  type PayItem,
} from './inputs'

interface Props {
  person: CorrectionRow
  items: PayItem[]
  /** The item being edited, if any. */
  open: ItemCode | undefined
  onOpen: (item: ItemCode) => void
  onSave: (input: PayInput) => void
  onClose: () => void
}

/** A person of the correction: each input with what it was, and a value-only editor. */
export function CorrectionPerson({ person, items, open, onOpen, onSave, onClose }: Props) {
  const { t } = useTranslation()
  const unitOf = (code: ItemCode) => items.find((i) => i.code === code)?.unit ?? 'AMOUNT'
  const editing = person.inputs.find((i) => i.itemCode === open)
  return (
    <div className="inputs__person">
      <div className="inputs__row">
        <div className="inputs__who">
          <span>{person.fullName}</span>
        </div>
        <div className="inputs__lines">
          {person.inputs.map((input) => (
            <div key={input.itemCode} className="inputs__line">
              <span className="inputs__label">{t(`inputs.item.${input.itemCode}`)}</span>
              {input.value !== input.was && input.was && (
                <span className="inputs__was">
                  {t('inputs.was')} <InputValue unit={unitOf(input.itemCode)} value={input.was} />
                </span>
              )}
              <b className="inputs__amount">
                {input.value ? <InputValue unit={unitOf(input.itemCode)} value={input.value} /> : '—'}
              </b>
              <button
                type="button"
                className="inputs__link"
                aria-label={`${t('inputs.edit')} ${person.fullName} ${t(`inputs.item.${input.itemCode}`)}`}
                onClick={() => onOpen(input.itemCode)}
              >
                {t('inputs.edit')}
              </button>
            </div>
          ))}
        </div>
      </div>
      {editing && (
        <ValuePanel
          key={editing.itemCode}
          code={editing.itemCode}
          item={items.find((i) => i.code === editing.itemCode)}
          start={editing.value ?? ''}
          onSave={onSave}
          onClose={onClose}
        />
      )}
    </div>
  )
}

interface PanelProps {
  code: ItemCode
  item: PayItem | undefined
  start: string
  onSave: (input: PayInput) => void
  onClose: () => void
}

function ValuePanel({ code, item, start, onSave, onClose }: PanelProps) {
  const { t } = useTranslation()
  const [text, setText] = useState(start)
  const [error, setError] = useState<InputError | null>(null)

  function save() {
    if (!item) return
    const checked = validateInput(item, text)
    if (checked.error) return setError(checked.error)
    onSave({ itemCode: code, value: checked.value! })
  }

  return (
    <div className="inputs__panel">
      <div className="inputs__value">
        <Field
          id="input-value"
          label={t(`inputs.item.${code}`)}
          large
          dir="ltr"
          inputMode="decimal"
          autoFocus
          value={text}
          error={error ? t(`inputs.error.${error}`) : undefined}
          onChange={(e) => {
            setText(e.target.value)
            setError(null)
          }}
        />
        <span className="inputs__unit">
          {item?.unit === 'AMOUNT' ? t('currency') : t(`inputs.unit.${item?.unit}`)}
        </span>
      </div>
      <div className="inputs__actions">
        <Button size="small" onClick={save}>
          {t('inputs.save')}
        </Button>
        <Button size="small" variant="secondary" onClick={onClose}>
          {t('inputs.back')}
        </Button>
      </div>
    </div>
  )
}
