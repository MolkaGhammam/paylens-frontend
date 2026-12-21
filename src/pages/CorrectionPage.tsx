import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router-dom'
import { ApiError } from '../api'
import { AppShell } from '../components/AppShell'
import { Button } from '../components/Button'
import { ErrorLine } from '../components/ErrorLine'
import { Steps } from '../components/Steps'
import { CorrectionPay } from '../corrections/CorrectionPay'
import { ApproveStep, CalculateStep, WaitStep } from '../corrections/CorrectionSteps'
import { approveCorrection, calculateCorrection, useCorrection } from '../corrections/corrections'
import { useCorrectionDoor as useDoor, type Step } from '../corrections/correctionDoor'
import { OpenCorrectionForm } from '../corrections/OpenCorrectionForm'
import { formatFullDate, localTime, parsePeriod, periodLabel } from '../i18n/dates'
import { useRun } from '../runs/runs'
import { NotFoundPage } from './NotFoundPage'
import { RunDoor } from './RunPage'
import './RunPage.css'
import './CorrectionPage.css'

interface FrameProps {
  period: string
  number: number
  shown: Step
  door: ReturnType<typeof useDoor>
  children: ReactNode
}

function Frame({ period, number, shown, door, children }: FrameProps) {
  const { t } = useTranslation()
  return (
    <AppShell>
      <RunDoor text={door} dark={shown === 4} />
      <div className="run__content">
        <div className="crumb">
          <Link to={`/payroll/runs/${period}`}>{periodLabel(t, period)}</Link>
        </div>
        <h1 className="page-title run__title">
          {t('correction.word')} <strong>{number}</strong>
        </h1>
        <Steps
          current={shown}
          steps={[
            { key: 'choose', label: t('correction.steps.choose') },
            { key: 'calculate', label: t('run.steps.calculate') },
            { key: 'approve', label: t('run.steps.approve') },
          ]}
        />
        {children}
      </div>
    </AppShell>
  )
}

/** Opening: only an approved or paid month can be corrected. */
function NewCorrection({ period }: { period: string }) {
  const { data: run, error } = useRun(period)
  const door = useDoor(period, undefined, 1)
  const approved = run?.status === 'APPROVED' || run?.status === 'PAID'
  return (
    <Frame period={period} number={(run?.corrections?.length ?? 0) + 1} shown={1} door={door}>
      {error && <ErrorLine code={error.code} />}
      {run && !approved && <ErrorLine code="RUN_NOT_APPROVED" />}
      {run && approved && <OpenCorrectionForm period={period} employees={run.employees} />}
    </Frame>
  )
}

function OpenedCorrection({ period, no }: { period: string; no: string }) {
  const { t, i18n } = useTranslation()
  const { data: correction, error, reload } = useCorrection(period, no)
  const [step, setStep] = useState<Step>()
  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState<ApiError>()

  const settled = correction?.status === 'APPROVED' || correction?.status === 'PAID'
  const shown: Step = settled ? 4 : (step ?? (correction?.status === 'CALCULATED' ? 2 : 1))
  const door = useDoor(period, correction, shown)
  if (error?.status === 404) return <NotFoundPage />

  const go = (next: Step) => {
    setActionError(undefined)
    setStep(next)
  }
  async function act(send: (period: string, number: number) => Promise<unknown>) {
    setBusy(true)
    setActionError(undefined)
    try {
      await send(period, Number(no))
      reload()
    } catch (e) {
      setActionError(e instanceof ApiError ? e : new ApiError(0, 'UNKNOWN'))
    }
    setBusy(false)
  }

  const approval = correction?.approval
  return (
    <Frame period={period} number={correction?.number ?? Number(no)} shown={shown} door={door}>
      {error && <ErrorLine code={error.code} />}
      {correction && shown === 1 && <WaitStep correction={correction} onNext={() => go(2)} />}
      {correction && shown === 2 && (
        <CalculateStep
          correction={correction}
          busy={busy}
          error={actionError}
          onCalculate={() => act(calculateCorrection)}
          onBack={() => go(1)}
          onNext={() => go(3)}
        />
      )}
      {correction && shown === 3 && (
        <ApproveStep
          correction={correction}
          busy={busy}
          error={actionError}
          onApprove={() => act(approveCorrection)}
          onBack={() => go(2)}
        />
      )}
      {correction && shown === 4 && (
        <>
          {approval && (
            <p className="correction__approved">
              {t('run.approvedBy', {
                name: i18n.language === 'ar' ? approval.fullNameAr : approval.fullName,
                date: formatFullDate(t, localTime(approval.at)),
                time: localTime(approval.at).slice(11, 16),
              })}
            </p>
          )}
          <div className="card run__panel">
            <CorrectionPay correction={correction} onPaid={reload} />
          </div>
          <div className="run__actions run__actions--end">
            <Button to={`/payroll/runs/${period}/history`}>{t('run.seeHistory')}</Button>
          </div>
        </>
      )}
    </Frame>
  )
}

/** /payroll/runs/:period/corrections/new opens one; /corrections/:no follows it to payment. */
export function CorrectionPage() {
  const { period = '', no = '' } = useParams()
  if (!parsePeriod(period) || !/^(new|[1-9]\d*)$/.test(no)) return <NotFoundPage />
  return no === 'new' ? <NewCorrection period={period} /> : <OpenedCorrection period={period} no={no} />
}
