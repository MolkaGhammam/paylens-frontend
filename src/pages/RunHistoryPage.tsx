import { Trans, useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router-dom'
import { AppShell } from '../components/AppShell'
import { Arch } from '../components/Arch'
import { MoneyAmount } from '../components/MoneyAmount'
import { HISTORY, type HistoryEvent } from '../fixtures/runs'
import { capitalize, formatDayMonthTime, monthName, parsePeriod } from '../i18n/dates'
import { NotFoundPage } from './NotFoundPage'
import './RunHistoryPage.css'

function EventText({ event }: { event: HistoryEvent }) {
  const { t } = useTranslation()
  if (event.code === 'BACK_TO_DRAFT' && event.change) {
    return (
      <Trans
        i18nKey="history.BACK_TO_DRAFT"
        values={{ name: event.change.employeeName }}
        components={{ from: <MoneyAmount amount={event.change.from} />, to: <MoneyAmount amount={event.change.to} /> }}
      />
    )
  }
  if (event.employees !== undefined) return <>{t(`history.${event.code}`, { count: event.employees })}</>
  return <>{t(`history.${event.code}`)}</>
}

/** US-08: the audit trail of one run. Every change, who made it and when; read-only. */
export function RunHistoryPage() {
  const { t } = useTranslation()
  const { period = '' } = useParams()
  const parts = parsePeriod(period)
  const events = HISTORY[period]
  if (!parts || !events) return <NotFoundPage />

  return (
    <AppShell>
      <div className="column">
        <div className="crumb">
          <Link to="/payroll/runs">{t('run.crumb')}</Link>
        </div>
        <h1 className="page-title history__title">
          <Trans
            i18nKey="history.title"
            values={{ month: capitalize(monthName(t, parts.month)) }}
            components={{ strong: <strong /> }}
          />
        </h1>
        <p className="lede history__intro">{t('history.intro')}</p>
        <ol className="history" aria-label={t('history.list')}>
          {events.map((event, index) => (
            <li key={event.at} className="history__item">
              <Arch
                shape="mini"
                className={index === 0 ? 'history__marker history__marker--latest' : 'history__marker'}
              />
              <div className="history__body">
                <div>
                  <div className={index === 0 ? 'history__what history__what--latest' : 'history__what'}>
                    <EventText event={event} />
                  </div>
                  <div className="history__who">{event.by}</div>
                </div>
                <span className="history__when">{formatDayMonthTime(t, event.at)}</span>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </AppShell>
  )
}
