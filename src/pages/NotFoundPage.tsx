import { useTranslation } from 'react-i18next'
import { Button } from '../components/Button'
import { Header } from '../components/Header'
import './NotFoundPage.css'

export function NotFoundPage() {
  const { t } = useTranslation()
  return (
    <div>
      <Header />
      <main className="not-found">
        <h1 className="not-found__title">{t('notFound.title')}</h1>
        <Button to="/">{t('notFound.back')}</Button>
      </main>
    </div>
  )
}
