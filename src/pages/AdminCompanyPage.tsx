import { Trans, useTranslation } from 'react-i18next'
import { AppShell } from '../components/AppShell'
import { Field } from '../components/Field'
import { COMPANY } from '../fixtures/admin'
import { LANGUAGES } from '../i18n/languages'
import './AdminCompanyPage.css'

/** Company settings. Read-only in Phase 0: the fields show what is stored, and there is nothing to save. */
export function AdminCompanyPage() {
  const { t } = useTranslation()

  return (
    <AppShell>
      <div className="column column--narrow">
        <h1 className="page-title company__title">
          <Trans i18nKey="company.title" components={{ strong: <strong /> }} />
        </h1>
        <div className="stack">
          <Field id="company-name" label={t('company.name')} value={COMPANY.name} readOnly />
          <div className="company__pair">
            <div className="company__half">
              <Field id="company-cnss" label={t('company.cnss')} value={COMPANY.cnssEmployerNumber} dir="ltr" readOnly />
            </div>
            <div className="company__half">
              <Field id="company-tax" label={t('company.taxId')} value={COMPANY.taxId} dir="ltr" readOnly />
            </div>
          </div>
          <div>
            <div className="company__language-label" id="company-language">
              {t('company.language')}
            </div>
            <div className="company__languages" role="radiogroup" aria-labelledby="company-language">
              {LANGUAGES.map((language) => (
                <span
                  key={language}
                  role="radio"
                  aria-checked={language === COMPANY.defaultLanguage}
                  className="company__language"
                  lang={language}
                >
                  {t(`language.${language}`)}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  )
}
