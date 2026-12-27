import ReactMarkdown, { type Components } from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkBreaks from 'remark-breaks'
import { FileText, ExternalLink } from 'lucide-react'
import type { ReactNode } from 'react'

function toPlainText(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(toPlainText).join('')
  if (node && typeof node === 'object' && 'props' in node) {
    return toPlainText((node as { props?: { children?: ReactNode } }).props?.children)
  }
  return ''
}

function isPdfUrl(href: string) {
  try {
    const url = new URL(href, 'https://example.com')
    return /\.pdf$/i.test(url.pathname)
  } catch {
    return false
  }
}

function fileNameFromUrl(href: string) {
  try {
    const url = new URL(href, 'https://example.com')
    const segment = url.pathname.split('/').filter(Boolean).pop() || ''
    return decodeURIComponent(segment)
  } catch {
    return 'document.pdf'
  }
}

function PdfAttachment({ href, children }: { href: string; children: ReactNode }) {
  const fileName = fileNameFromUrl(href)
  const label = toPlainText(children).trim() || fileName
  const showFileName = fileName && fileName.toLowerCase() !== label.toLowerCase()

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="group my-6 flex items-center gap-4 rounded-xl border border-border bg-card p-4 no-underline shadow-sm transition-all hover:border-primary/50 hover:shadow-md"
    >
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
        <FileText className="h-5 w-5" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold text-foreground group-hover:text-primary">
          {label}
        </span>
        <span className="mt-0.5 block truncate text-xs text-muted-foreground">
          {showFileName ? `${fileName} · ` : ''}PDF document
        </span>
      </span>
      <span className="flex shrink-0 items-center gap-1.5 rounded-md border border-border px-2.5 py-1 text-xs font-medium text-primary">
        View
        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
      </span>
    </a>
  )
}

const components: Components = {
  h1: ({ children }) => (
    <h2 className="mt-10 mb-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">{children}</h2>
  ),
  h2: ({ children }) => (
    <h2 className="mt-10 mb-3 text-2xl font-semibold tracking-tight text-foreground">{children}</h2>
  ),
  h3: ({ children }) => (
    <h3 className="mt-8 mb-2 text-xl font-semibold tracking-tight text-foreground">{children}</h3>
  ),
  h4: ({ children }) => (
    <h4 className="mt-6 mb-2 text-lg font-semibold text-foreground">{children}</h4>
  ),
  h5: ({ children }) => (
    <h5 className="mt-5 mb-2 text-base font-semibold text-foreground">{children}</h5>
  ),
  h6: ({ children }) => (
    <h6 className="mt-5 mb-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
      {children}
    </h6>
  ),
  p: ({ children }) => <p className="mb-5 leading-relaxed text-foreground/90">{children}</p>,
  a: ({ href, children }) => {
    if (!href) return <span>{children}</span>
    if (isPdfUrl(href)) return <PdfAttachment href={href}>{children}</PdfAttachment>

    const isExternal = /^https?:\/\//i.test(href)
    return (
      <a
        href={href}
        {...(isExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        className="font-medium text-primary underline decoration-primary/40 underline-offset-4 transition-colors hover:decoration-primary"
      >
        {children}
        {isExternal && (
          <ExternalLink className="ml-1 inline h-3.5 w-3.5 align-baseline" aria-hidden="true" />
        )}
      </a>
    )
  },
  img: ({ src, alt }) => {
    if (typeof src !== 'string' || !src) return null
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={typeof alt === 'string' && alt ? alt : 'Photo from blog post'}
        loading="lazy"
        decoding="async"
        className="my-2 h-auto w-full rounded-xl border border-border bg-muted object-contain"
      />
    )
  },
  ul: ({ children }) => (
    <ul className="mb-5 list-disc pl-6 marker:text-primary">{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="mb-5 list-decimal pl-6 marker:text-primary">{children}</ol>
  ),
  li: ({ children }) => <li className="my-1 leading-relaxed text-foreground/90">{children}</li>,
  blockquote: ({ children }) => (
    <blockquote className="my-6 rounded-r-lg border-l-4 border-primary/40 bg-muted/60 px-5 py-3 italic text-muted-foreground">
      {children}
    </blockquote>
  ),
  code: ({ className, children }) => {
    const isBlock = /language-/.test(className || '')
    if (isBlock) {
      return <code className={`${className ?? ''} font-mono text-sm`}>{children}</code>
    }
    return (
      <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-sm text-foreground">
        {children}
      </code>
    )
  },
  pre: ({ children }) => (
    <pre className="my-6 overflow-x-auto rounded-xl border border-border bg-muted p-4 leading-relaxed">
      {children}
    </pre>
  ),
  hr: () => <hr className="my-8 border-border" />,
  strong: ({ children }) => <strong className="font-semibold text-foreground">{children}</strong>,
  table: ({ children }) => (
    <div className="my-6 overflow-x-auto rounded-xl border border-border">
      <table className="w-full border-collapse text-left text-sm">{children}</table>
    </div>
  ),
  thead: ({ children }) => <thead className="bg-muted/60">{children}</thead>,
  th: ({ children }) => (
    <th className="border-b border-border px-4 py-2.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="border-b border-border px-4 py-2.5 align-top text-foreground/90">{children}</td>
  ),
  input: ({ type, checked }) =>
    type === 'checkbox' ? (
      <input
        type="checkbox"
        checked={Boolean(checked)}
        readOnly
        disabled
        className="mr-2 align-middle accent-primary"
      />
    ) : null,
}

export function BlogPostContent({ content }: { content: string }) {
  return (
    <div className="break-words text-base text-foreground [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
      <ReactMarkdown remarkPlugins={[remarkGfm, remarkBreaks]} components={components}>
        {content}
      </ReactMarkdown>
    </div>
  )
}
