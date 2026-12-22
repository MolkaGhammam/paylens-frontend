import { Trans, useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { AppShell } from '../components/AppShell'
import { MoneyAmount } from '../components/MoneyAmount'
import { formatDayMonth, localTime, monthName, parsePeriod, periodLabel } from '../i18n/dates'
import { useMyPayslips, type PayslipRow } from '../payslips/payslips'
import { useLanguage } from '../i18n/useLanguage'
import { useSession } from '../session/SessionContext'
import './EmployeeHomePage.css'

function previousMonthName(t: ReturnType<typeof useTranslation>['t'], period: string): string {
  const parts = parsePeriod(period)
  return parts ? monthName(t, parts.month) : period
}

function Note({ payslip }: { payslip: PayslipRow }) {
  const { t } = useTranslation()
  if (payslip.version && payslip.correctedAt)
    return <>{t('home.corrected', { date: formatDayMonth(t, localTime(payslip.correctedAt)) })}</>
  const c = payslip.comparison
  if (!c) return null
  const month = previousMonthName(t, c.previousPeriod)
  if (c.code === 'SAME_AS_PREVIOUS') return <>{t('home.sameAs', { month })}</>
  return (
    <Trans
      i18nKey="home.vs"
      values={{ month }}
      components={{ diff: <MoneyAmount amount={c.difference} sign="difference" /> }}
    />
  )
}

export function EmployeeHomePage() {
  const { t } = useTranslation()
  const language = useLanguage()
  const { person } = useSession()
  const { data: payslips = [] } = useMyPayslips()
  const latest = payslips.find((p) => p.status === 'APPROVED')
  const gain = latest?.comparison && Number(latest.comparison.difference) > 0 ? latest.comparison : null
  const name = (language === 'ar' ? person?.fullNameAr : person?.fullName)?.split(' ')[0] ?? ''

  return (
    <AppShell>
      <div className="column">
        <h1 className="page-title home__hello">
          <Trans i18nKey="home.hello" values={{ name }} components={{ strong: <strong /> }} />
        </h1>
        {latest && gain && (
          <p className="lede home__latest">
            <Trans
              i18nKey="home.latest"
              values={{
                month: previousMonthName(t, latest.period),
                previous: previousMonthName(t, gain.previousPeriod),
              }}
              components={{
                more: <strong className="home__more" />,
                amount: <MoneyAmount amount={gain.difference} />,
              }}
            />
          </p>
        )}
        <h2 className="home__list-title">{t('home.listTitle')}</h2>
        <div className="card">
          {payslips.map((payslip) =>
            payslip.status === 'APPROVED' && payslip.netPay ? (
              <Link key={payslip.period} to={`/me/payslips/${payslip.period}`} className="row home__row">
                <span className="home__month">{periodLabel(t, payslip.period)}</span>
                <span className="home__note">
                  <Note payslip={payslip} />
                </span>
                <span className="home__net numeric-end">
                  <MoneyAmount amount={payslip.netPay} />
                </span>
                <span className="home__open numeric-end">{t('home.open')}</span>
              </Link>
            ) : (
              <div key={payslip.period} className="row home__row home__row--waiting">
                <span className="home__month">{periodLabel(t, payslip.period)}</span>
                <span className="home__note">{t('home.afterApproval')}</span>
                <span className="home__net home__net--waiting numeric-end">{t('home.notReady')}</span>
                <span className="home__open" />
              </div>
            ),
          )}
        </div>
      </div>
    </AppShell>
  )
}
