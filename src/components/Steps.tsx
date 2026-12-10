import './Steps.css'

interface Props {
  steps: { key: string; label: string }[]
  /** 1-based number of the current step. */
  current: number
  className?: string
}

/** The guided 1-2-3: done steps are lavender, the current one is blue, the rest are quiet. */
export function Steps({ steps, current, className }: Props) {
  return (
    <ol className={className ? `steps ${className}` : 'steps'}>
      {steps.map((step, index) => {
        const number = index + 1
        const state = number === current ? 'active' : number < current ? 'done' : 'todo'
        return (
          <li
            key={step.key}
            className={`steps__item steps__item--${state} arch arch--step`}
            aria-current={state === 'active' ? 'step' : undefined}
          >
            <div className="steps__number">{number}</div>
            <div className="steps__label">{step.label}</div>
          </li>
        )
      })}
    </ol>
  )
}
