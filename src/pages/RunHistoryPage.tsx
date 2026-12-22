import { Trans, useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router-dom'
import { AppShell } from '../components/AppShell'
import { Arch } from '../components/Arch'
import { ErrorLine } from '../components/ErrorLine'
import { MoneyAmount } from '../components/MoneyAmount'
import {
  capitalize,
  formatDayLongMonth,
  formatDayMonthTime,
  localTime,
  monthName,
  parsePeriod,
} from '../i18n/dates'
import { useInputValue } from '../inputs/useInputValue'
import { useRunEvents, type RunEvent } from '../runs/runs'
import { NotFoundPage } from './NotFoundPage'
import './RunHistoryPage.css'

function EventText({ event }: { event: RunEvent }) {
  const { t } = useTranslation()
  const body = <EventBody event={event} />
  if (event.correction == null || event.code === 'CORRECTION_OPENED') return body
  return (
    <>
      {t('history.correctionOf', { number: event.correction })}
      {body}
    </>
  )
}

function EventBody({ event }: { event: RunEvent }) {
  const { t } = useTranslation()
  const value = useInputValue()
  const change = event.change
  if (event.code === 'CORRECTION_INPUTS_CHANGED' && change?.item) {
    const item = change.item
    const what = t(`run.changes.item.${item}`, {
      value: t('correction.fromTo', {
        from: value(item, change.from ?? '0'),
        to: value(item, change.to ?? '0'),
      }),
    })
    return <>{t('history.CORRECTION_INPUTS_CHANGED', { name: change.employeeName, what })}</>
  }
  if (event.code === 'CORRECTION_OPENED')
    return <>{t('history.CORRECTION_OPENED', { number: event.correction, reason: event.reason })}</>
  if (event.code === 'PAID' && event.payment?.paidOn)
    return <>{t('history.PAID', { date: formatDayLongMonth(t, event.payment.paidOn) })}</>
  if (event.code === 'PAYMENT_FILE_CREATED' && event.payment?.total)
    return (
      <Trans
        i18nKey="history.PAYMENT_FILE_CREATED"
        components={{ total: <MoneyAmount amount={event.payment.total} /> }}
      />
    )
  if (change?.from && change.to) {
    return (
      <Trans
        i18nKey="history.BACK_TO_DRAFT"
        values={{ name: change.employeeName }}
        components={{
          from: <MoneyAmount amount={change.from} />,
          to: <MoneyAmount amount={change.to} />,
        }}
      />
    )
  }
  if (change?.item)
    return (
      <>{t('history.INPUTS_CHANGED', { name: change.employeeName, item: t(`inputs.item.${change.item}`) })}</>
    )
  if (change) return <>{t('history.BACK_TO_DRAFT_DETAILS', { name: change.employeeName })}</>
  if (event.employees !== null) return <>{t(`history.${event.code}`, { count: event.employees })}</>
  return <>{t(`history.${event.code}`)}</>
}

export function RunHistoryPage() {
  const { t, i18n } = useTranslation()
  const { period = '' } = useParams()
  const parts = parsePeriod(period)
  const { data: events = [], error } = useRunEvents(period)
  if (!parts || error?.status === 404) return <NotFoundPage />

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
        {error && <ErrorLine code={error.code} />}
        <ol className="history" aria-label={t('history.list')}>
          {events.map((event, index) => (
            <li key={`${event.at}-${event.code}`} className="history__item">
              <Arch
                shape="mini"
                className={index === 0 ? 'history__marker history__marker--latest' : 'history__marker'}
              />
              <div className="history__body">
                <div>
                  <div className={index === 0 ? 'history__what history__what--latest' : 'history__what'}>
                    <EventText event={event} />
                  </div>
                  <div className="history__who">
                    {i18n.language === 'ar' ? event.fullNameAr : event.fullName}
                  </div>
                </div>
                <span className="history__when">{formatDayMonthTime(t, localTime(event.at))}</span>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </AppShell>
  )
}
