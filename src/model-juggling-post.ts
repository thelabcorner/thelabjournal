import type { Entry, Section } from './data'
// The Markdown document is the canonical editorial source of Journal 012.
// Preserve Markdown for the reader; flattened paragraphs support archive/search.
import manuscript from '../content/drafts/the-cost-of-making-a-model-juggle.md?raw'

const plainText = (value: string) => value
  .replace(/\*\*(.*?)\*\*/g, '$1')
  .replace(/\*([^*]+)\*/g, '$1')
  .replace(/\x60+/g, '')
  .replace(/\s+/g, ' ')
  .trim()

const plainParagraphs = (markdown: string): string[] => markdown
  .split(/\r?\n\s*\r?\n/)
  .map(block => plainText(block.replace(/^#{3,6}\s+/gm, '').replace(/^>\s?/gm, '')))
  .filter(Boolean)

function parseEssay(markdown: string) {
  const body = markdown.replace(/^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/, '')
  const introLines: string[] = []
  const sections: Section[] = []
  let current: { heading: string; lines: string[] } | undefined

  const finishSection = () => {
    if (!current) return
    const source = current.lines.join('\n').trim()
    sections.push({
      heading: current.heading,
      paragraphs: plainParagraphs(source),
      markdown: source,
    })
  }

  for (const line of body.split(/\r?\n/)) {
    if (/^#\s+/.test(line)) continue // The article shell renders the H1.
    const section = /^##\s+(.+?)\s*$/.exec(line)
    if (section) {
      finishSection()
      current = { heading: plainText(section[1]), lines: [] }
    } else if (current) {
      current.lines.push(line)
    } else {
      introLines.push(line)
    }
  }
  finishSection()
  const introMarkdown = introLines.join('\n').trim()
  return { introMarkdown, intro: plainParagraphs(introMarkdown), sections }
}

const essay = parseEssay(manuscript)

export const modelJugglingPost: Entry = {
  slug: 'the-cost-of-making-a-model-juggle',
  title: 'The Cost of Making a Model Juggle',
  shortTitle: 'The Cost of Making a Model Juggle',
  contextLabel: 'Journal / 012',
  topic: 'Essays',
  stage: 'Editorial draft',
  type: 'Personal essay',
  date: '2026-12-04',
  minutes: 11,
  issue: 'J–012',
  figure: 'agent',
  summary: 'Why piling unrelated instructions onto an agent can make a capable model less effective at the task it was supposed to solve.',
  keywords: ['LLMs', 'Context engineering', 'Prompt engineering', 'Inference-time reasoning', 'Instruction interference', 'Task decomposition', 'OpenFork'],
  introMarkdown: essay.introMarkdown,
  intro: essay.intro,
  sections: essay.sections,
}
