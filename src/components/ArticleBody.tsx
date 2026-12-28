import { Fragment } from 'react'

/**
 * Renderiza o artigo da Dra. Jacqueline (texto simples com marcação leve)
 * diretamente em JSX — nunca via dangerouslySetInnerHTML. Suporta:
 *   "## Título"   → subtítulo serifado
 *   "- item"      → lista com marcador dourado
 *   **negrito**   → <strong>
 * Parágrafos são separados por linha em branco.
 */

function renderInline(text: string) {
  const parts = text.split(/\*\*(.+?)\*\*/g)
  return parts.map((part, index) =>
    index % 2 === 1 ? <strong key={index}>{part}</strong> : <Fragment key={index}>{part}</Fragment>,
  )
}

export function ArticleBody({ article }: { article: string }) {
  const blocks = article.split(/\n\n+/).filter((block) => block.trim().length > 0)
  const elements: React.ReactNode[] = []
  let listBuffer: string[] = []

  const flushList = (key: string) => {
    if (listBuffer.length === 0) return
    elements.push(
      <ul key={key} className="my-4 space-y-2 pl-1">
        {listBuffer.map((item, index) => (
          <li key={index} className="flex gap-3 text-lead">
            <span
              aria-hidden="true"
              className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D4933B]"
            />
            <span>{renderInline(item)}</span>
          </li>
        ))}
      </ul>,
    )
    listBuffer = []
  }

  blocks.forEach((block, index) => {
    const lines = block.split('\n').map((line) => line.trim())

    if (lines.every((line) => line.startsWith('- '))) {
      lines.forEach((line) => listBuffer.push(line.slice(2)))
      return
    }

    flushList(`list-${index}`)
    const text = lines.join(' ')

    if (text.startsWith('## ')) {
      elements.push(
        <h2
          key={index}
          className="mt-8 mb-3 font-serif text-xl font-semibold text-coffee sm:text-2xl"
        >
          {renderInline(text.slice(3))}
        </h2>,
      )
      return
    }

    elements.push(
      <p key={index} className="mb-4 leading-relaxed text-lead">
        {renderInline(text)}
      </p>,
    )
  })

  flushList('list-final')

  return <div className="text-[15px] sm:text-base">{elements}</div>
}
