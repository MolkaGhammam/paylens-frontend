import { Trans, useTranslation } from 'react-i18next'
import { Button } from '../components/Button'
import { MoneyAmount } from '../components/MoneyAmount'
import { StatusPill } from '../components/StatusPill'
import type { Run } from './runs'

interface Props {
  run: Run
  onCheckAgain: () => void
  onNext: () => void
}

/** Step 1 of a run: who is paid and who still blocks the calculation. */
export function CheckStep({ run, onCheckAgain, onNext }: Props) {
  const { t } = useTranslation()
  const blocked = run.total - run.readyCount
  return (
    <>
      {blocked > 0 && (
        <div className="run__alert">
          <span>
            <Trans i18nKey="run.toFix" count={blocked} components={{ strong: <strong /> }} />
          </span>
          <Button variant="secondary" attention onClick={onCheckAgain}>
            {t('run.checkAgain')}
          </Button>
        </div>
      )}
      <div className="card">
        {run.employees.map((person) => (
          <div key={person.number} className="run__person">
            <span className="run__person-name">{person.fullName}</span>
            <span className="run__person-gross">{person.gross && <MoneyAmount amount={person.gross} />}</span>
            <StatusPill tone={person.status === 'READY' ? 'ready' : 'attention'}>
              {t(`run.status.${person.status}`)}
            </StatusPill>
          </div>
        ))}
      </div>
      <div className="run__actions run__actions--end">
        <Button disabled={blocked > 0} onClick={onNext}>
          {t('run.next')}
        </Button>
      </div>
    </>
  )
}
