import { fromMarkdown } from 'mdast-util-from-markdown'
import { gfm } from 'micromark-extension-gfm'
import { gfmFromMarkdown } from 'mdast-util-gfm'
import { toHast } from 'mdast-util-to-hast'
import { toHtml } from 'hast-util-to-html'
import { REPO_SLUG } from './release-shared'

// Raw HTML is disabled. Never load embedded images or accept arbitrary link destinations.
export function renderNotes(markdown: string): string {
  // The version already appears in the card header.
  const notes = markdown.replace(/^([ \t]*(?:#{1,6}[ \t]+)?)what['’]s new in v\d+\.\d+\.\d+[ \t]*·[ \t]*/i, '$1')
  const root = fromMarkdown(notes, { extensions: [gfm()], mdastExtensions: [gfmFromMarkdown()] })
  const tree = toHast(root, { clobberPrefix: 'release-note-' })
  if (tree.type !== 'root') throw new Error('Invalid release document')
  const stack = [...tree.children]
  while (stack.length) {
    const node = stack.pop()
    if (node?.type !== 'element') continue
    stack.push(...node.children)
    if (node.tagName === 'img') {
      node.tagName = 'span'
      node.children = [{ type: 'text', value: String(node.properties.alt ?? '') }]
      node.properties = {}
    }
    if (node.tagName === 'a') {
      const href = String(node.properties.href ?? '')
      const prefix = `https://github.com/${REPO_SLUG}/`
      if (href.startsWith('#release-note-')) continue
      if (href.startsWith(prefix) && /^((issues|pull)\/\d+|commit\/[a-f0-9]+|releases\/tag\/v?[\d.]+|compare\/[\w.-]+)$/.test(href.slice(prefix.length))) {
        node.properties = { href, rel: ['noopener', 'noreferrer'] }
      } else {
        node.tagName = 'span'
        node.properties = {}
      }
    }
  }
  return toHtml(tree)
}
