import { Trans, useTranslation } from 'react-i18next'
import { MoneyAmount } from '../components/MoneyAmount'
import { ErrorLine } from '../components/ErrorLine'
import { capitalize, formatFullDate, monthName, parsePeriod } from '../i18n/dates'
import { BankFileButton } from '../payments/BankFileButton'
import { PaidOnForm } from '../payments/PaidOnForm'
import '../payments/Pay.css'
import { bankFileName, usePayment } from '../payments/payments'
import { correctionPath, type Correction } from './corrections'

/** Step 4 of a correction: one card to download the transfers and record the payment day. */
export function CorrectionPay({ correction, onPaid }: { correction: Correction; onPaid: () => void }) {
  const { t } = useTranslation()
  const base = correctionPath(correction.period, correction.number)
  const { data: payment, error, reload } = usePayment(base)
  const month = monthName(t, parsePeriod(correction.period)!.month)

  if (error) return <ErrorLine code={error.code} />
  if (!payment) return null
  if (payment.paidOn)
    return (
      <>
        <p className="run__prompt run__prompt--tight">
          {t('pay.paidOn', { date: formatFullDate(t, payment.paidOn, true) })}
        </p>
        {correction.periodNet && (
          <p className="run__readable">
            <Trans
              i18nKey="correction.periodNetNow"
              values={{ month: capitalize(month) }}
              components={{ amount: <MoneyAmount amount={correction.periodNet} /> }}
            />
          </p>
        )}
      </>
    )
  return (
    <>
      <div className="run__summary-row pay__total">
        <span>{t('pay.transfers', { count: payment.transfers })}</span>
        <b>
          <MoneyAmount amount={payment.total} withCurrency />
        </b>
      </div>
      {payment.missing.length > 0 && (
        <p className="pay__missing">
          {t('pay.missing', { names: payment.missing.map((m) => m.fullName).join(', ') })}
        </p>
      )}
      <div className="pay__inline">
        {payment.missing.length === 0 && (
          <BankFileButton
            base={base}
            payment={payment}
            fileName={bankFileName(correction.period, correction.number)}
            onDone={reload}
          />
        )}
        {payment.file && (
          <PaidOnForm
            base={base}
            payment={payment}
            onPaid={() => {
              reload()
              onPaid()
            }}
          />
        )}
      </div>
    </>
  )
}
