/**
 * Plays the ComfyUI loop only while the block is mostly in view.
 * The sources are added on the first 75 percent view, so the poster alone loads.
 * The poster stays in place for reduced motion and when playback fails.
 */
const videos = document.querySelectorAll<HTMLVideoElement>('.comfy-loop')
const loaded = new WeakSet<HTMLVideoElement>()

const makeSource = (src: string, type: string): HTMLSourceElement => {
  const source = document.createElement('source')
  source.src = src
  source.type = type
  return source
}

const start = (video: HTMLVideoElement): void => {
  if (!loaded.has(video)) {
    loaded.add(video)
    const small = video.clientWidth <= 468
    const webm = small ? video.dataset.mobileWebm : video.dataset.loopWebm
    const mp4 = small ? video.dataset.mobileMp4 : video.dataset.loopMp4
    if (webm) video.append(makeSource(webm, 'video/webm'))
    if (mp4) video.append(makeSource(mp4, 'video/mp4'))
    video.load()
  }
  void video.play().catch((error: unknown) => console.warn('comfy loop did not start', error))
}

for (const video of videos) {
  video.addEventListener('playing', () => video.classList.add('is-playing'))
}

const observer = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      const video = entry.target as HTMLVideoElement
      if (entry.intersectionRatio >= 0.75) {
        start(video)
      } else if (entry.intersectionRatio < 0.25) {
        video.pause()
        video.classList.remove('is-playing')
      }
    }
  },
  { threshold: [0, 0.25, 0.75, 1] },
)

const motion = matchMedia('(prefers-reduced-motion: reduce)')
const syncMotion = (): void => {
  observer.disconnect()
  for (const video of videos) {
    if (motion.matches) {
      video.pause()
      video.classList.remove('is-playing')
    } else observer.observe(video)
  }
}
motion.addEventListener('change', syncMotion)
syncMotion()
