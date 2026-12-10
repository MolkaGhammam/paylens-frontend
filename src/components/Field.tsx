import type { InputHTMLAttributes } from 'react'
import './Field.css'

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  id: string
  label: string
  error?: string
  large?: boolean
}

/** A label with an underline input. Every input has a visible label and its error is announced. */
export function Field({ id, label, error, large = false, className, ...input }: Props) {
  const errorId = `${id}-error`
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        className={[large && 'field__input--large', error && 'field__input--error', className]
          .filter(Boolean)
          .join(' ')}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        {...input}
      />
      {error && (
        <p id={errorId} className="field__error" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
