import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { useParams, useSearchParams } from 'react-router-dom'
import { Button } from '../components/Button'
import { ErrorLine } from '../components/ErrorLine'
import { LanguageSwitch } from '../components/LanguageSwitch'
import { MoneyAmount } from '../components/MoneyAmount'
import { formatFullDate, localTime, monthName, parsePeriod, periodLabel } from '../i18n/dates'
import { formatRate, fractionToPercent } from '../i18n/formatRate'
import { useLanguage } from '../i18n/useLanguage'
import { DocumentTable } from '../payslips/DocumentTable'
import { usePayslipDocument, type PayslipDocument } from '../payslips/document'
import { NotFoundPage } from './NotFoundPage'
import './PayslipPrintPage.css'

function Parties({ doc }: { doc: PayslipDocument }) {
  const { t } = useTranslation()
  const { company, employee } = doc
  const month = parsePeriod(doc.period)!
  return (
    <div className="sheet__parties">
      <div className="sheet__block">
        <div className="sheet__caption">{t('print.employer')}</div>
        <div className="sheet__name">{company.name}</div>
        <div>{company.address}</div>
        <div>
          {t('print.cnssNo')} <span dir="ltr">{company.cnssNumber}</span>
        </div>
        <div>
          {t('print.taxId')} <span dir="ltr">{company.taxId}</span>
        </div>
      </div>
      <div className="sheet__block">
        <div className="sheet__caption">{t('print.employee')}</div>
        <div className="sheet__name">{employee.fullName}</div>
        <div>
          {t('print.no')} {employee.number}
          {employee.jobTitle && ` · ${employee.jobTitle}`}
        </div>
        <div>
          {t(`print.family.${employee.familySituation}`)}, {t('print.children', { count: employee.children })}
        </div>
        <div>
          {t('print.days', {
            last: doc.daysInPeriod,
            month: monthName(t, month.month),
            year: month.year,
            paid: doc.daysPaid,
          })}
        </div>
      </div>
    </div>
  )
}

function Bottom({ doc }: { doc: PayslipDocument }) {
  const { t } = useTranslation()
  const language = useLanguage()
  const employer = doc.lines.find((l) => l.code === 'CNSS_EMPLOYER')
  return (
    <div className="sheet__parties">
      <div>
        <div className="sheet__subhead">{t('print.paidBy')}</div>
        {employer && (
          <div className="sheet__pair">
            <span>
              {t('print.cnssEmployer')} ·{' '}
              {formatRate(fractionToPercent(String(employer.inputs.rate)), language)}%
            </span>
            <MoneyAmount amount={employer.amount} />
          </div>
        )}
        <div className="sheet__pair sheet__strong">
          <span>{t('print.employerCost')}</span>
          <MoneyAmount amount={doc.employerCost} />
        </div>
      </div>
      <div>
        <div className="sheet__subhead">{t('print.payment')}</div>
        {doc.employee.ribEnd && <div>{t('print.transfer', { end: doc.employee.ribEnd })}</div>}
        {doc.payments.map((p, i) => (
          <div key={p.paidOn} className="sheet__pair">
            <span>{t('print.paid', { date: formatFullDate(t, p.paidOn) })}</span>
            <MoneyAmount amount={p.amount} sign={i === 0 ? 'none' : 'difference'} />
          </div>
        ))}
      </div>
    </div>
  )
}

/** The payslip as a printable A4 sheet: the browser prints it or saves it as PDF. */
export function PayslipPrintPage() {
  const { t } = useTranslation()
  const { period = '' } = useParams()
  const [search, setSearch] = useSearchParams()
  const { data: doc, error } = usePayslipDocument(period, search.get('version'))
  const corrected = doc && doc.version > 0
  const autoprint = search.get('print') !== null
  const printed = useRef(false)

  // "Download PDF" lands here with print=1: open the browser's print dialog once the sheet is there.
  useEffect(() => {
    if (!doc || !autoprint || printed.current) return
    printed.current = true
    window.print()
  }, [doc, autoprint])

  // The title becomes the PDF's file name when the browser saves the page.
  useEffect(() => {
    if (!doc) return
    const before = document.title
    document.title = `paylens-payslip-${doc.period}-${doc.employee.number}${corrected ? `-c${doc.version}` : ''}`
    return () => {
      document.title = before
    }
  }, [doc, corrected])

  if (!parsePeriod(period) || error?.status === 404) return <NotFoundPage />
  const calculated = doc && localTime(doc.calculatedAt)
  const approvedAt = doc?.versions.find((v) => v.version === doc.version)?.at
  return (
    <div className="print">
      <div className="print__toolbar">
        <Button variant="secondary" size="small" to={`/me/payslips/${period}`}>
          {t('run.back')}
        </Button>
        {doc && doc.versions.length > 1 && (
          <div className="print__versions" role="group" aria-label={t('print.version')}>
            {[...doc.versions].reverse().map((v) => (
              <button
                key={v.version}
                type="button"
                aria-pressed={v.version === doc.version}
                onClick={() => setSearch({ version: String(v.version) }, { replace: true })}
              >
                {t(v.version > 0 ? 'print.corrected' : 'print.original')}
              </button>
            ))}
          </div>
        )}
        <div className="print__languages">
          <LanguageSwitch />
        </div>
        <Button size="small" onClick={() => window.print()}>
          {t('print.print')}
        </Button>
      </div>
      {error && <ErrorLine code={error.code} />}
      {doc && calculated && (
        <article className="sheet">
          <header className="sheet__head">
            <div className="sheet__brand">{t('brand')}</div>
            <div className="sheet__title">
              <div className="sheet__title-text">{t('print.title')}</div>
              <div className="sheet__muted">{periodLabel(t, doc.period)}</div>
              {corrected && approvedAt && (
                <div className="sheet__correction">
                  {t('print.correction', {
                    number: doc.version,
                    date: formatFullDate(t, localTime(approvedAt)),
                  })}
                </div>
              )}
            </div>
          </header>
          <Parties doc={doc} />
          <DocumentTable doc={doc} />
          <div className="sheet__net">
            <span>{t('print.net')}</span>
            <b>
              <MoneyAmount amount={doc.netPay} withCurrency />
            </b>
          </div>
          <Bottom doc={doc} />
          <footer className="sheet__foot">
            {corrected && doc.replaces && (
              <div>{t('print.replaces', { number: doc.version, date: formatFullDate(t, doc.replaces) })}</div>
            )}
            <div>
              {t('print.rule', {
                version: doc.ruleVersion,
                date: formatFullDate(t, calculated),
                time: calculated.slice(11, 16),
              })}
            </div>
          </footer>
        </article>
      )}
    </div>
  )
}
