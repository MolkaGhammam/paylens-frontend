import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ApiError } from '../api'
import { Button } from '../components/Button'
import { ErrorLine } from '../components/ErrorLine'
import { downloadBankFile, type Payment } from './payments'

interface Props {
  base: string
  payment: Payment
  fileName: string
  onDone: () => void
}

/** Writing the file stores the transfers, so the payment is read again afterwards. */
export function BankFileButton({ base, payment, fileName, onDone }: Props) {
  const { t } = useTranslation()
  const [failure, setFailure] = useState<string>()
  const [busy, setBusy] = useState(false)

  async function download() {
    setBusy(true)
    setFailure(undefined)
    try {
      await downloadBankFile(base, fileName)
      onDone()
    } catch (e) {
      setFailure(e instanceof ApiError ? e.code : 'UNKNOWN')
    }
    setBusy(false)
  }

  return (
    <>
      <Button variant={payment.file ? 'secondary' : 'primary'} onClick={download} disabled={busy}>
        {t('pay.download')}
      </Button>
      {failure && <ErrorLine code={failure} />}
    </>
  )
}
