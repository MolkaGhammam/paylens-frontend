# ADR 0006: Three languages from the first screen, Arabic right to left

Status: accepted, 10 December 2026

## Context

Employees read payslips in English, French or Arabic. Adding right-to-left layout late means rewriting every screen, so it is built in from the start.

## Decision

- Words live in three files: `en.json`, `fr.json`, `ar.json`, loaded by i18next. A test fails if a key exists in one file and not in the others; plural forms are checked per language (Arabic has six).
- Choosing Arabic sets `<html lang="ar" dir="rtl">`, and the whole layout mirrors. All CSS uses logical properties (`margin-inline-start`, `padding-inline`, `inset-inline-end`, `text-align: end`); a test fails if any CSS uses `left`, `right`, or their margin, padding or border forms.
- Numbers are formatted with the browser's `Intl.NumberFormat`, always with exactly three decimals: English `2,161.884`, French `2 161,884`, Arabic as in Tunisia (locale `ar-TN`) `2.161,884`, with Latin digits as in the Arabic prototype. Amounts are wrapped so they always read left to right, even inside Arabic text.
- Payslip terms use the official words: salaire brut, retenue à la source, net à payer. Arabic uses the terms from the Arabic payslip prototype, and month names follow Tunisian usage.
- The font is Readex Pro, which covers Latin and Arabic.
- The chosen language is remembered in the browser; nothing about it goes to a server in Phase 0.

## Consequences

- Every new screen must have three languages and an RTL check before it is done; the definition of done says so.
- The frontend owns the words (see ADR 0007), so adding a language is adding a file.

## Alternatives considered

- Translate later: causes the layout rewrite this ADR avoids.
- Server-side formatting: the browser already knows each reader's number format.
