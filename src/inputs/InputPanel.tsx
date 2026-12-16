import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '../components/Button'
import { Field } from '../components/Field'
import { Steps } from '../components/Steps'
import { validateInput, type InputError, type ItemCode, type PayInput, type PayItem } from './inputs'

interface Props {
  items: PayItem[]
  /** The input being edited; null to add a new one. */
  editing: PayInput | null
  onSave: (input: PayInput) => void
  onRemove: () => void
  onClose: () => void
}

/** Add or edit one input in two steps: the item, then its value. */
export function InputPanel({ items, editing, onSave, onRemove, onClose }: Props) {
  const { t } = useTranslation()
  const [code, setCode] = useState<ItemCode | null>(editing?.itemCode ?? null)
  const [text, setText] = useState(editing?.value ?? '')
  const [error, setError] = useState<InputError | null>(null)
  const item = items.find((i) => i.code === code)

  function save() {
    if (!item) return
    const checked = validateInput(item, text)
    if (checked.error) return setError(checked.error)
    onSave({ itemCode: item.code, value: checked.value! })
  }

  return (
    <div className="inputs__panel">
      <Steps
        className="inputs__steps"
        current={item ? 2 : 1}
        steps={[
          { key: 'item', label: t('inputs.steps.item') },
          { key: 'value', label: t('inputs.steps.value') },
        ]}
      />
      {!item ? (
        <div className="inputs__options" role="group" aria-label={t('inputs.steps.item')}>
          {items.map((i) => (
            <button key={i.code} type="button" className="inputs__option" onClick={() => setCode(i.code)}>
              {t(`inputs.item.${i.code}`)}
            </button>
          ))}
        </div>
      ) : (
        <>
          <div className="inputs__value">
            <Field
              id="input-value"
              label={t(`inputs.item.${item.code}`)}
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
              {item.unit === 'AMOUNT' ? t('currency') : t(`inputs.unit.${item.unit}`)}
            </span>
          </div>
          <div className="inputs__actions">
            <Button size="small" onClick={save}>
              {t('inputs.save')}
            </Button>
            <Button size="small" variant="secondary" onClick={editing ? onClose : () => setCode(null)}>
              {t('inputs.back')}
            </Button>
            {editing && (
              <button type="button" className="inputs__link inputs__remove" onClick={onRemove}>
                {t('inputs.remove')}
              </button>
            )}
          </div>
        </>
      )}
    </div>
  )
}
