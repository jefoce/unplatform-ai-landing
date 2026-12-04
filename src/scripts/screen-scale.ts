const hostEl = document.querySelector('[data-app-screen]')
const box = hostEl instanceof HTMLElement ? hostEl.parentElement : null

if (hostEl instanceof HTMLElement && box instanceof HTMLElement) {
  const app = hostEl.querySelector<HTMLElement>('.app-video')
  const designWidth = app?.offsetWidth || 1372
  const fit = () => {
    const isMobile = window.matchMedia('(max-width: 767px)').matches
    // Below 768 the whole app window scales to the container, no crop.
    const scale = isMobile
      ? box.clientWidth / designWidth
      : Math.min(box.clientWidth / designWidth, 0.86)
    hostEl.style.setProperty('--screen-scale', String(scale))
  }

  new ResizeObserver(fit).observe(box)
  fit()
}
