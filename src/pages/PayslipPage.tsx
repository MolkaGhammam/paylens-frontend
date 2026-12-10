import { useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AppShell } from '../components/AppShell'
import { Arch } from '../components/Arch'
import { Door } from '../components/Door'
import { MoneyAmount } from '../components/MoneyAmount'
import { WhyList } from '../components/WhyList'
import { payslipFor, type Payslip } from '../fixtures/payslips'
import {
  capitalize,
  formatDayLongMonth,
  formatDayMonth,
  monthName,
  parsePeriod,
  periodLabel,
} from '../i18n/dates'
import { formatMoney } from '../i18n/formatMoney'
import { useLanguage } from '../i18n/useLanguage'
import { PHONE_MAX_WIDTH, useViewportWidth } from '../i18n/useViewportWidth'
import { NotFoundPage } from './NotFoundPage'
import './PayslipPage.css'

const TOGGLE_PERIODS = ['2026-10', '2026-11', '2026-12']

function Comparison({ payslip, phone }: { payslip: Payslip; phone: boolean }) {
  const { t } = useTranslation()
  const c = payslip.comparison
  if (c.code === 'NONE') return null
  const previous = parsePeriod(c.previousPeriod)
  const month = previous ? monthName(t, previous.month) : c.previousPeriod
  if (c.code === 'SAME_AS_PREVIOUS') {
    return <p className="payslip__compare">{t('payslip.compare.SAME_AS_PREVIOUS', { month })}</p>
  }
  return (
    <p className="payslip__compare">
      <Trans
        i18nKey={phone ? 'payslip.comparePhone.SALARY_RAISE' : 'payslip.compare.SALARY_RAISE'}
        values={{ month, since: formatDayLongMonth(t, c.since) }}
        components={{
          diff: <MoneyAmount amount={c.difference} sign="difference" />,
          from: <MoneyAmount amount={c.salaryFrom} />,
          to: <MoneyAmount amount={c.salaryTo} />,
        }}
      />
    </p>
  )
}

function RuleLine({ payslip }: { payslip: Payslip }) {
  const { t } = useTranslation()
  if (!payslip.rule) return null
  const at = payslip.rule.calculatedAt
  return (
    <p className="payslip__rule">
      {t('payslip.rule', {
        version: payslip.rule.version,
        date: formatDayMonth(t, at),
        time: at.split('T')[1].slice(0, 5),
      })}
    </p>
  )
}

function StepLabel({ code }: { code: 'GROSS' | 'CNSS_EMPLOYEE' | 'TAXES' }) {
  const { t } = useTranslation()
  const main = t(`payslip.steps.${code}`)
  const official = t(`payslip.official.${code}`)
  return (
    <>
      <span className="payslip__tile-label">{main}</span>
      {official.toLowerCase() !== main.toLowerCase() && <span className="payslip__tile-official">{official}</span>}
    </>
  )
}

/** Net pay as the door shows it on a phone: big whole part, smaller decimals. */
function PhoneNet({ amount }: { amount: string }) {
  const language = useLanguage()
  const text = formatMoney(amount, language)
  const whole = text.slice(0, -4)
  const decimals = text.slice(-4)
  return (
    <span className="money">
      {whole}
      <span className="payslip__phone-decimals">{decimals}</span>
    </span>
  )
}

/** US-06, US-07, US-09: one payslip, three steps, "Why?" on each, and the comparison. */
export function PayslipPage() {
  const { t } = useTranslation()
  const { period = '' } = useParams()
  const navigate = useNavigate()
  const language = useLanguage()
  const width = useViewportWidth()
  const phone = width <= PHONE_MAX_WIDTH
  // On a phone every step starts closed; on desktop the taxes step starts open.
  const [selected, setSelected] = useState(() => (window.innerWidth <= PHONE_MAX_WIDTH ? -1 : 2))
  const payslip = payslipFor(period)
  const parts = parsePeriod(period)

  if (!payslip || !parts) return <NotFoundPage />

  const ready = payslip.status === 'APPROVED' && payslip.netPay !== undefined
  const month = capitalize(monthName(t, parts.month))
  const step = payslip.steps[selected]
  const monthToggle = (
    <div className="payslip__toggle" role="group" aria-label={t('payslip.months')}>
      {TOGGLE_PERIODS.map((p) => (
        <button
          key={p}
          type="button"
          className="payslip__toggle-button"
          aria-pressed={p === period}
          onClick={() => navigate(`/me/payslips/${p}`)}
        >
          {t(`month.short.${parsePeriod(p)!.month}`)}
        </button>
      ))}
    </div>
  )
  const notReady = (
    <div className="payslip__waiting">
      <p className="payslip__waiting-title">{t('payslip.notReadyTitle')}</p>
      <p className="payslip__waiting-text">{t('payslip.notReadyText', { month: monthName(t, parts.month) })}</p>
    </div>
  )

  if (phone) {
    const doorWidth = Math.min(350, width - 40)
    return (
      <div className="phone">
        <div className="phone__bar">
          <span className="phone__brand">{t('brand')}</span>
          <Link to="/me" className="phone__link">
            {t('nav.myPayslips')}
          </Link>
        </div>
        <div className="phone__body">
          <Door width={doorWidth} height={300} textTop={120} compact tone={ready ? 'blue' : 'muted'}>
            {ready && payslip.netPay ? (
              <>
                <div className="phone__door-top">
                  {t('payslip.doorTopPhone', { period: periodLabel(t, period), currency: t('currency') })}
                </div>
                <div className="phone__door-big">
                  <PhoneNet amount={payslip.netPay} />
                </div>
              </>
            ) : (
              <>
                <div className="phone__door-top">{periodLabel(t, period)}</div>
                <div className="phone__door-big">{t('payslip.notReadyDoor')}</div>
                <div className="door__sub">{t('payslip.waiting')}</div>
              </>
            )}
          </Door>
          {ready ? (
            <>
              <Comparison payslip={payslip} phone />
              <div className="phone__steps card">
                {payslip.steps.map((s, index) => (
                  <div key={s.code} className="phone__step">
                    <button
                      type="button"
                      className="phone__step-row"
                      aria-expanded={selected === index}
                      onClick={() => setSelected(selected === index ? -1 : index)}
                    >
                      <Arch shape="mini" className="phone__step-badge">
                        {index + 1}
                      </Arch>
                      <span className="phone__step-label">{t(`payslip.steps.${s.code}`)}</span>
                      <b>
                        <MoneyAmount amount={s.amount} sign={s.kind === 'DEDUCTION' ? 'deduction' : 'none'} />
                      </b>
                    </button>
                    {selected === index && (
                      <div className="phone__why">
                        <WhyList items={s.why} label={t('payslip.details')} />
                      </div>
                    )}
                  </div>
                ))}
              </div>
              <p className="phone__hint">{t('payslip.tapHint', { version: payslip.rule?.version })}</p>
            </>
          ) : (
            notReady
          )}
        </div>
      </div>
    )
  }

  return (
    <AppShell>
      <Door width={320} height={440} textTop={language === 'ar' ? 147 : 150} tone={ready ? 'blue' : 'muted'}>
        {ready && payslip.netPay ? (
          <>
            <div className="door__top">{t('payslip.doorTop', { currency: t('currency') })}</div>
            <div className="door__big payslip__net">
              <MoneyAmount amount={payslip.netPay} />
            </div>
            <div className="door__sub">
              {payslip.paidOn && t('payslip.paid', { date: formatDayLongMonth(t, payslip.paidOn) })}
            </div>
          </>
        ) : (
          <>
            <div className="door__top">{periodLabel(t, period)}</div>
            <div className="door__big payslip__net payslip__net--small">{t('payslip.notReadyDoor')}</div>
            <div className="door__sub">{t('payslip.waiting')}</div>
          </>
        )}
      </Door>
      <div className="payslip__content">
        <div className="payslip__title-bar">
          <h1 className="page-title">
            {month} <strong>{parts.year}</strong>
          </h1>
          {monthToggle}
        </div>
        {ready && step !== undefined ? (
          <>
            <Comparison payslip={payslip} phone={false} />
            <div className="payslip__tiles">
              {payslip.steps.map((s, index) => (
                <Arch
                  key={s.code}
                  as="button"
                  type="button"
                  shape="tile"
                  className={selected === index ? 'payslip__tile payslip__tile--selected' : 'payslip__tile'}
                  aria-pressed={selected === index}
                  onClick={() => setSelected(index)}
                >
                  <span className="payslip__tile-number">{index + 1}</span>
                  <StepLabel code={s.code} />
                  <span className="payslip__tile-amount">
                    <MoneyAmount amount={s.amount} sign={s.kind === 'DEDUCTION' ? 'deduction' : 'none'} />
                  </span>
                </Arch>
              ))}
            </div>
            <WhyList items={step.why} label={t('payslip.details')} />
            <RuleLine payslip={payslip} />
          </>
        ) : (
          notReady
        )}
      </div>
    </AppShell>
  )
}
