import path from 'node:path'

export const ROOT = path.resolve(import.meta.dirname, '../..')
export const DIST = path.join(ROOT, 'dist')

/** The public base path of the site, always with a leading and a trailing slash. */
export function siteBase(value = process.env.SITE_BASE ?? '/') {
  const parts = value.split('/').filter(Boolean)
  return parts.length ? `/${parts.join('/')}/` : '/'
}
