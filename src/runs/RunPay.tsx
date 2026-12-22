import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '../components/Button'
import {
  formatDayLongMonth,
  formatDayMonth,
  formatFullDate,
  localTime,
  monthName,
  parsePeriod,
} from '../i18n/dates'
import { BankFileButton } from '../payments/BankFileButton'
import { PaidOnForm } from '../payments/PaidOnForm'
import '../payments/Pay.css'
import { bankFileName, prettyRib, type Payment } from '../payments/payments'
import { MoneyAmount } from '../components/MoneyAmount'

interface Props {
  period: string
  payment: Payment
  onChange: () => void
}

/** Step 4 of an approved run: write the bank file, then record the day the bank paid. */
export function RunPay({ period, payment, onChange }: Props) {
  const { t } = useTranslation()
  const [tab, setTab] = useState<'file' | 'date'>('file')
  const month = monthName(t, parsePeriod(period)!.month)
  const base = `/api/runs/${period}`

  if (payment.paidOn)
    return (
      <div className="card run__panel">
        <p className="run__prompt run__prompt--tight">
          {t('pay.paidOn', { date: formatFullDate(t, payment.paidOn, true) })}
        </p>
        <p className="run__readable">
          {t('pay.employeesSee', { count: payment.transfers, date: formatDayLongMonth(t, payment.paidOn) })}
        </p>
      </div>
    )
  return (
    <div className="card run__panel">
      <div className="pay__head">
        <b className="pay__title">{t('pay.title', { month })}</b>
        <ol className="pay__tabs">
          <li className={tab === 'file' ? 'pay__tab pay__tab--current' : 'pay__tab pay__tab--done'}>
            {t('pay.tabFile')}
          </li>
          <li className={tab === 'date' ? 'pay__tab pay__tab--current' : 'pay__tab'}>{t('pay.tabDate')}</li>
        </ol>
      </div>
      {tab === 'file' ? (
        <FileTab period={period} payment={payment} onChange={onChange} onNext={() => setTab('date')} />
      ) : (
        <PaidOnForm
          base={base}
          payment={payment}
          onPaid={onChange}
          label={t('pay.bankPaidOn')}
          before={
            <Button variant="secondary" onClick={() => setTab('file')}>
              {t('run.back')}
            </Button>
          }
        />
      )}
    </div>
  )
}

function FileTab({ period, payment, onChange, onNext }: Props & { onNext: () => void }) {
  const { t } = useTranslation()
  const missing = payment.missing
  const ready = payment.transfers - missing.length
  return (
    <>
      {missing.length > 0 && (
        <p className="pay__missing-box">
          {t('pay.missing', { names: missing.map((m) => m.fullName).join(', ') })}
        </p>
      )}
      <div className="run__summary-row pay__total">
        <span>
          {missing.length > 0
            ? t('pay.accountsReady', { ready, total: payment.transfers })
            : t('pay.transfers', { count: payment.transfers })}
        </span>
        <b>
          <MoneyAmount amount={payment.total} withCurrency />
        </b>
      </div>
      <div className="pay__from">
        <span>{t('pay.from')}</span>
        <span dir="ltr">
          {payment.company.name} · {prettyRib(payment.company.rib)}
        </span>
      </div>
      {payment.file && (
        <p className="pay__downloaded">
          {t('pay.downloaded', {
            name: payment.file.name,
            date: formatDayMonth(t, localTime(payment.file.at)),
            time: localTime(payment.file.at).slice(11, 16),
          })}
        </p>
      )}
      <div className="pay__inline">
        {missing.length === 0 && (
          <BankFileButton
            base={`/api/runs/${period}`}
            payment={payment}
            fileName={bankFileName(period)}
            onDone={onChange}
          />
        )}
        {payment.file && missing.length === 0 && <Button onClick={onNext}>{t('pay.nextDate')}</Button>}
      </div>
    </>
  )
}
