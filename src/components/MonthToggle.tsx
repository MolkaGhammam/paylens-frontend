import './MonthToggle.css'

interface Props {
  label: string
  options: { period: string; label: string }[]
  current: string
  onPick: (period: string) => void
}

export function MonthToggle({ label, options, current, onPick }: Props) {
  return (
    <div className="month-toggle" role="group" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.period}
          type="button"
          className="month-toggle__button"
          aria-pressed={option.period === current}
          onClick={() => onPick(option.period)}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
