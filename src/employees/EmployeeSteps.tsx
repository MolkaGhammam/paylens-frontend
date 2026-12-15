import { useTranslation } from 'react-i18next'
import { Button } from '../components/Button'
import { Field } from '../components/Field'
import { MoneyAmount } from '../components/MoneyAmount'
import { RULE_VERSION } from '../fixtures/storyline'
import type { FamilySituation } from './employees'
import '../pages/AddEmployeePage.css'

const MAX_CHILDREN = 10

interface PersonProps {
  name: string
  number: string
  startDate: string
  nameError?: string
  numberFixed?: boolean
  onChange: (change: Partial<{ name: string; number: string; startDate: string }>) => void
}

export function PersonStep({ name, number, startDate, nameError, numberFixed, onChange }: PersonProps) {
  const { t } = useTranslation()
  return (
    <>
      <Field
        id="name"
        label={t('addEmployee.fullName')}
        value={name}
        error={nameError}
        onChange={(event) => onChange({ name: event.target.value })}
      />
      <div className="add__pair">
        <div className="add__half">
          <Field
            id="number"
            label={t('addEmployee.employeeNo')}
            value={number}
            readOnly={numberFixed}
            onChange={(event) => onChange({ number: event.target.value })}
          />
        </div>
        <div className="add__half">
          <Field
            id="start"
            label={t('addEmployee.startDate')}
            type="date"
            value={startDate}
            onChange={(event) => onChange({ startDate: event.target.value })}
          />
        </div>
      </div>
    </>
  )
}

interface FamilyProps {
  family: FamilySituation
  childCount: number
  onFamily: (family: FamilySituation) => void
  onChildren: (children: number) => void
}

export function FamilyStep({ family, childCount, onFamily, onChildren }: FamilyProps) {
  const { t } = useTranslation()
  return (
    <>
      <div className="add__options" role="group" aria-label={t('addEmployee.steps.family')}>
        {(['SINGLE', 'HEAD_OF_HOUSEHOLD'] as const).map((option) => (
          <button
            key={option}
            type="button"
            className="add__option"
            aria-pressed={family === option}
            onClick={() => onFamily(option)}
          >
            {t(`employee.situations.${option}`)}
          </button>
        ))}
      </div>
      <div className="add__children">
        <span>
          {t('addEmployee.children')} <span className="add__hint">{t('addEmployee.childrenHint')}</span>
        </span>
        <div className="add__counter">
          <Button
            variant="secondary"
            ariaLabel={t('addEmployee.lessChildren')}
            onClick={() => onChildren(Math.max(0, childCount - 1))}
          >
            −
          </Button>
          <span className="add__count" aria-live="polite">
            {childCount}
          </span>
          <Button
            variant="secondary"
            ariaLabel={t('addEmployee.moreChildren')}
            onClick={() => onChildren(Math.min(MAX_CHILDREN, childCount + 1))}
          >
            +
          </Button>
        </div>
      </div>
    </>
  )
}

interface SalaryProps {
  salary: string
  grossError?: string
  estimate: string | null
  onSalary: (salary: string) => void
}

export function SalaryStep({ salary, grossError, estimate, onSalary }: SalaryProps) {
  const { t } = useTranslation()
  return (
    <>
      <Field
        id="gross"
        label={t('addEmployee.grossLabel')}
        large
        inputMode="decimal"
        dir="ltr"
        placeholder={t('addEmployee.grossPlaceholder')}
        value={salary}
        error={grossError}
        onChange={(event) => onSalary(event.target.value)}
      />
      <div className="add__estimate">
        <span>
          {t('addEmployee.estimated')}{' '}
          <span className="add__estimate-rule">{t('addEmployee.rules', { version: RULE_VERSION })}</span>
        </span>
        <span className="add__estimate-value" aria-live="polite">
          {estimate ? <MoneyAmount amount={estimate} /> : '—'}
        </span>
      </div>
    </>
  )
}
