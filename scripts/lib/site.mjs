import path from 'node:path'

export const ROOT = path.resolve(import.meta.dirname, '../..')
export const DIST = path.join(ROOT, 'dist')

/** The GitHub repository in which the landing page proposes new decks. */
export const siteRepository = () =>
  (process.env.SITE_REPOSITORY || 'https://github.com/scorpion-monitoring/slides').replace(/\/+$/, '')

/** The public base path of the site, always with a leading and a trailing slash. */
export function siteBase(value = process.env.SITE_BASE ?? '/') {
  const parts = value.split('/').filter(Boolean)
  return parts.length ? `/${parts.join('/')}/` : '/'
}
