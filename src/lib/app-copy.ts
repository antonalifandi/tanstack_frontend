import type { AppLanguage } from '#/lib/language'
import { appEngCopy } from '#/languages/app_eng'
import { appIdnCopy } from '#/languages/app_idn'

const APP_COPY = {
  id: appIdnCopy,
  en: appEngCopy,
} as const

export function getAppCopy(language: AppLanguage) {
  return APP_COPY[language]
}
