/**
 * Maps the app's viewport units onto the app window container.
 * Only arbitrary values change, so landing classes such as min-h-svh stay.
 */
const mapUnits = (segment: string): string => {
  return segment.replace(/(?<![a-zA-Z])(dvh|svh|vh|vw)(?![a-zA-Z])/g, (unit) => (unit === 'vw' ? 'cqw' : 'cqh'))
}

/**
 * Maps vh, dvh and svh to cqh and vw to cqw inside arbitrary values.
 */
export function mapViewportUnits(value: string): string {
  return value.replace(/\[[^\]]*\]/g, mapUnits)
}

/**
 * Maps the class attributes of rendered scene markup.
 */
export function mapSceneHtml(html: string): string {
  return html.replace(/\bclass="([^"]*)"/g, (_match, value: string) => `class="${mapViewportUnits(value)}"`)
}
