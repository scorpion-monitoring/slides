import favicon from '../../branding/scorpion-favicon.png'

// Slidev writes the `favicon` option into the page as it is, without the base path of the deck. The theme
// therefore sets an empty icon there (its default would load one from a CDN) and the real one here.
export default () => {
  if (typeof document === 'undefined') return
  document.querySelector<HTMLLinkElement>('link[rel="icon"]')?.setAttribute('href', favicon)
}
