import { FLOW_SLUGS, TOPIC_SLUGS } from './types'

export interface HashTarget {
  topic: string
  flow: string
  step: number
}

/**
 * Splits a `#topic/flow/step` hash and keeps only known slugs.
 * An unknown part becomes an empty string so the caller falls back to the first one.
 */
export function parseHash(hash: string): HashTarget {
  const [rawTopic = '', rawFlow = '', rawStep = '0'] = hash.replace(/^#/, '').split('/')
  const topic = TOPIC_SLUGS.find((slug) => slug === rawTopic) ?? ''
  const flow = FLOW_SLUGS.find((slug) => slug === rawFlow) ?? ''
  const step = Number.parseInt(rawStep, 10)

  return { topic, flow, step: Number.isInteger(step) && step > 0 ? step : 0 }
}
