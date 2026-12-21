import { NUMBER_LOCALE } from './languages'
import { useLanguage } from './useLanguage'

/** "Amira and Youssef", "Amira et Youssef", "Amira و Youssef": names joined the reader's way. */
export function useNameList() {
  const language = useLanguage()
  const format = new Intl.ListFormat(NUMBER_LOCALE[language], { type: 'conjunction' })
  return (names: string[]) => format.format(names)
}
