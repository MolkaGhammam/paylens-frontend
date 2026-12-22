import { useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { AppShell } from '../components/AppShell'
import { Arch } from '../components/Arch'
import { Door } from '../components/Door'
import { MoneyAmount } from '../components/MoneyAmount'
import { Button } from '../components/Button'
import { MonthToggle } from '../components/MonthToggle'
import { WhyList } from '../components/WhyList'
import {
  capitalize,
  formatDayLongMonth,
  formatDayMonth,
  localTime,
  monthName,
  parsePeriod,
  periodLabel,
} from '../i18n/dates'
import { formatMoney } from '../i18n/formatMoney'
import { useLanguage } from '../i18n/useLanguage'
import { afterTaxOf } from '../payslips/lines'
import { stepsOf, useMyPayslip, useMyPayslips, type Payslip } from '../payslips/payslips'
import { ChangedLines, VersionNote, VersionSwitch } from '../payslips/VersionParts'
import { PHONE_MAX_WIDTH, useViewportWidth } from '../i18n/useViewportWidth'
import { NotFoundPage } from './NotFoundPage'
import './PayslipPage.css'

function Comparison({ payslip, phone }: { payslip: Payslip; phone: boolean }) {
  const { t } = useTranslation()
  if ((payslip.versions?.length ?? 0) > 1) return <VersionNote payslip={payslip} />
  const c = payslip.comparison
  if (!c) return null
  const previous = parsePeriod(c.previousPeriod)
  const month = previous ? monthName(t, previous.month) : c.previousPeriod
  if (c.code === 'SAME_AS_PREVIOUS') {
    return <p className="payslip__compare">{t('payslip.compare.SAME_AS_PREVIOUS', { month })}</p>
  }
  const diff = <MoneyAmount amount={c.difference} sign="difference" />
  if (c.code === 'NET_CHANGE' || !c.salaryFrom || !c.salaryTo || !c.since) {
    return (
      <p className="payslip__compare">
        <Trans i18nKey="payslip.compare.NET_CHANGE" values={{ month }} components={{ diff }} />
      </p>
    )
  }
  const raise = Number(c.salaryTo) > Number(c.salaryFrom)
  return (
    <p className="payslip__compare">
      <Trans
        i18nKey={phone && raise ? 'payslip.comparePhone.SALARY_RAISE' : 'payslip.compare.SALARY_CHANGE'}
        values={{ month, since: formatDayLongMonth(t, c.since) }}
        components={{
          diff,
          from: <MoneyAmount amount={c.salaryFrom} />,
          to: <MoneyAmount amount={c.salaryTo} />,
        }}
      />
    </p>
  )
}

function AfterTax({ payslip }: { payslip: Payslip }) {
  const { t } = useTranslation()
  return afterTaxOf(payslip).map((line) => (
    <div key={line.code} className="payslip__after">
      <span>
        <span className="payslip__after-label">{t('payslip.afterTax')} ·</span>{' '}
        {t(`inputs.item.${line.code}`)}
      </span>
      <b>
        <MoneyAmount amount={line.amount} sign="difference" />
      </b>
    </div>
  ))
}

function RuleLine({ payslip }: { payslip: Payslip }) {
  const { t } = useTranslation()
  if (!payslip.calculatedAt) return null
  const at = localTime(payslip.calculatedAt)
  const version = payslip.version === undefined ? '' : `version=${payslip.version}&`
  return (
    <div className="payslip__foot">
      <p className="payslip__rule">
        {t('payslip.rule', {
          version: payslip.ruleVersion,
          date: formatDayMonth(t, at),
          time: at.split('T')[1].slice(0, 5),
        })}
      </p>
      <Button variant="secondary" size="small" to={`/me/payslips/${payslip.period}/print?${version}print=1`}>
        {t('payslip.download')}
      </Button>
    </div>
  )
}

function StepLabel({ code }: { code: 'GROSS' | 'CNSS_EMPLOYEE' | 'TAXES' }) {
  const { t } = useTranslation()
  const main = t(`payslip.steps.${code}`)
  const official = t(`payslip.official.${code}`)
  return (
    <>
      <span className="payslip__tile-label">{main}</span>
      {official.toLowerCase() !== main.toLowerCase() && (
        <span className="payslip__tile-official">{official}</span>
      )}
    </>
  )
}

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

export function PayslipPage() {
  const { t } = useTranslation()
  const { period = '' } = useParams()
  const navigate = useNavigate()
  const language = useLanguage()
  const width = useViewportWidth()
  const phone = width <= PHONE_MAX_WIDTH
  const [selected, setSelected] = useState(() => (window.innerWidth <= PHONE_MAX_WIDTH ? -1 : 2))
  const parts = parsePeriod(period)
  const [search, setSearch] = useSearchParams()
  const asked = search.get('version')
  const { data: payslip, error } = useMyPayslip(period, asked === null ? null : Number(asked))
  const { data: rows = [] } = useMyPayslips()
  const pickVersion = (version: number) => {
    const latest = payslip?.versions?.[0]?.version
    setSearch(version === latest ? {} : { version: String(version) })
  }

  if (!parts || error) return <NotFoundPage />
  if (!payslip) return phone ? <div className="phone" /> : <AppShell>{null}</AppShell>

  const ready = payslip.status === 'APPROVED' && payslip.netPay !== null
  const steps = stepsOf(payslip)
  const paidDates = payslip.version
    ? (payslip.payments ?? []).flatMap((p) => (p.paidOn ? [p.paidOn] : []))
    : []
  const month = capitalize(monthName(t, parts.month))
  const step = steps[selected]
  const togglePeriods = rows
    .slice(0, 3)
    .map((row) => row.period)
    .reverse()
  const monthToggle = (
    <MonthToggle
      label={t('payslip.months')}
      options={togglePeriods.map((p) => ({ period: p, label: t(`month.short.${parsePeriod(p)!.month}`) }))}
      current={period}
      onPick={(p) => navigate(`/me/payslips/${p}`)}
    />
  )
  const notReady = (
    <div className="payslip__waiting">
      <p className="payslip__waiting-title">{t('payslip.notReadyTitle')}</p>
      <p className="payslip__waiting-text">
        {t('payslip.notReadyText', { month: monthName(t, parts.month) })}
      </p>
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
          <VersionSwitch payslip={payslip} onPick={pickVersion} />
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
                {steps.map((s, index) => (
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
                        <WhyList
                          items={s.why}
                          label={t('payslip.details')}
                          explain={s.explain}
                          version={payslip.ruleVersion}
                          validFrom={payslip.ruleValidFrom}
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
              <ChangedLines payslip={payslip} />
              <AfterTax payslip={payslip} />
              <RuleLine payslip={payslip} />
              <p className="phone__hint">{t('payslip.tapHint', { version: payslip.ruleVersion })}</p>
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
              {paidDates.length > 0
                ? t('payslip.paidMany', { dates: paidDates.map((d) => formatDayMonth(t, d)).join(' + ') })
                : payslip.paidOn &&
                  t(payslip.paid === false ? 'payslip.payDay' : 'payslip.paid', {
                    date: formatDayLongMonth(t, payslip.paidOn),
                  })}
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
        <VersionSwitch payslip={payslip} onPick={pickVersion} />
        {ready && step !== undefined ? (
          <>
            <Comparison payslip={payslip} phone={false} />
            <div className="payslip__tiles">
              {steps.map((s, index) => (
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
            <WhyList
              key={step.code}
              items={step.why}
              label={t('payslip.details')}
              explain={step.explain}
              version={payslip.ruleVersion}
              validFrom={payslip.ruleValidFrom}
            />
            <ChangedLines payslip={payslip} />
            <AfterTax payslip={payslip} />
            <RuleLine payslip={payslip} />
          </>
        ) : (
          notReady
        )}
      </div>
    </AppShell>
  )
}
