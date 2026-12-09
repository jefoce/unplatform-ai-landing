import type { APIRoute } from 'astro'
import { topics } from '../../data/flows'

export const GET: APIRoute = () => {
  const flows = topics.flatMap((topic) =>
    topic.flows.map((flow) => ({ topic: topic.slug, flow: flow.slug, steps: flow.steps.length })),
  )
  return new Response(JSON.stringify({ flows }), {
    headers: { 'content-type': 'application/json' },
  })
}
