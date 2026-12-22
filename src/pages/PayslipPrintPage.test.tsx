import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import i18n from '../i18n'
import { renderApp } from '../test/renderApp'
import { stubDocument } from '../test/stubCorrections'

const rowOf = (label: string) => screen.getByText(label).closest('tr') as HTMLElement

describe('Payslip document (print or save as PDF)', () => {
  it('lays out the corrected payslip with the employer, the lines and both payments', async () => {
    stubDocument()
    renderApp('/me/payslips/2027-01/print', 'amira')
    expect(await screen.findByText('Correction 1, 4 Feb 2027')).toBeInTheDocument()
    expect(screen.getByText('Medina Co. SARL')).toBeInTheDocument()
    expect(screen.getByText('No. 0042 · Comptable')).toBeInTheDocument()
    expect(screen.getByText('Single, no children')).toBeInTheDocument()
    expect(screen.getByText('1 to 31 January 2027 · 31 of 31 days paid')).toBeInTheDocument()
    expect(rowOf('Bonus')).toHaveTextContent('700.000')
    expect(rowOf('CNSS, employee share')).toHaveTextContent('3,700.0009.68%358.160')
    expect(rowOf('Solidarity contribution, CSS')).toHaveTextContent('1%31.752')
    expect(rowOf('Total')).toHaveTextContent('3,700.0001,133.553')
    expect(screen.getByText('Net to pay').parentElement).toHaveTextContent('2,566.447 TND')
    expect(screen.getByText('CNSS, employer share · 17.07%').parentElement).toHaveTextContent('631.590')
    expect(screen.getByText('Bank transfer, RIB ending 4260')).toBeInTheDocument()
    expect(screen.getByText('Paid 5 Feb 2027').parentElement).toHaveTextContent('+119.221')
    expect(screen.getByText('Correction 1 replaces the payslip of 28 Jan 2027.')).toBeInTheDocument()
    await waitFor(() => expect(document.title).toBe('paylens-payslip-2027-01-0042-c1'))
  })

  it('switches to the original, which has no correction line', async () => {
    stubDocument()
    renderApp('/me/payslips/2027-01/print', 'amira')
    await userEvent.click(await screen.findByRole('button', { name: 'Original' }))
    expect(
      await screen.findByText('Rules 2027.1 · calculated 28 Jan 2027 at 10:15 · never recalculated'),
    ).toBeInTheDocument()
    expect(screen.queryByText(/Correction 1/)).not.toBeInTheDocument()
    expect(screen.getByText('Net to pay').parentElement).toHaveTextContent('2,447.226 TND')
    await waitFor(() => expect(document.title).toBe('paylens-payslip-2027-01-0042'))
  })

  it('prints with the browser', async () => {
    stubDocument()
    const print = vi.fn()
    vi.stubGlobal('print', print)
    renderApp('/me/payslips/2027-01/print', 'amira')
    await userEvent.click(await screen.findByRole('button', { name: 'Print or save as PDF' }))
    expect(print).toHaveBeenCalled()
  })

  it('reads in French and in Arabic, amounts in the local format', async () => {
    stubDocument()
    renderApp('/me/payslips/2027-01/print', 'amira')
    await screen.findByText('Medina Co. SARL')
    await act(() => i18n.changeLanguage('fr'))
    expect(screen.getByText('Bulletin de paie')).toBeInTheDocument()
    expect(within(rowOf('Prime')).getByText(/700,000/)).toBeInTheDocument()
    await act(() => i18n.changeLanguage('ar'))
    expect(screen.getByText('كشف الأجر')).toBeInTheDocument()
    expect(screen.getByText('الصافي للدفع').parentElement).toHaveTextContent('2.566,447')
  })

  it('answers not found for a month without a payslip', async () => {
    stubDocument()
    renderApp('/me/payslips/2026-02/print', 'amira')
    expect(await screen.findByText('Page not found')).toBeInTheDocument()
  })
})

describe('Payslip document, opened from "Download PDF"', () => {
  afterEach(() => vi.restoreAllMocks())

  it('opens the print dialog once, when the sheet is on screen', async () => {
    stubDocument()
    const print = vi.spyOn(window, 'print').mockImplementation(() => {})
    renderApp('/me/payslips/2027-01/print?version=1&print=1', 'amira')
    expect(await screen.findByText('Correction 1, 4 Feb 2027')).toBeInTheDocument()
    await waitFor(() => expect(print).toHaveBeenCalledTimes(1))
  })

  it('does not print by itself when opened without print=1', async () => {
    stubDocument()
    const print = vi.spyOn(window, 'print').mockImplementation(() => {})
    renderApp('/me/payslips/2027-01/print', 'amira')
    expect(await screen.findByText('Correction 1, 4 Feb 2027')).toBeInTheDocument()
    expect(print).not.toHaveBeenCalled()
  })
})
