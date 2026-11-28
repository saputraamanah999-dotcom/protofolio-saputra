"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

/**
 * Render Markdown aman (tanpa raw HTML) dengan gaya tipografi kaca.
 */
export function Markdown({ content }: { content: string }) {
  return (
    <div className="markdown-body flex flex-col gap-4">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => <h1 className="type-title-1 mt-2 tracking-tight">{children}</h1>,
          h2: ({ children }) => <h2 className="type-title-2 mt-4 tracking-tight">{children}</h2>,
          h3: ({ children }) => <h3 className="type-headline mt-3">{children}</h3>,
          p: ({ children }) => <p className="type-body text-[var(--ink-muted)]">{children}</p>,
          a: ({ children, href }) => (
            <a
              href={href}
              target={href?.startsWith("http") ? "_blank" : undefined}
              rel="noopener noreferrer"
              className="font-semibold text-violet-600 underline-offset-2 hover:underline dark:text-violet-300"
            >
              {children}
            </a>
          ),
          ul: ({ children }) => <ul className="type-body flex list-disc flex-col gap-1.5 pl-6 text-[var(--ink-muted)]">{children}</ul>,
          ol: ({ children }) => <ol className="type-body flex list-decimal flex-col gap-1.5 pl-6 text-[var(--ink-muted)]">{children}</ol>,
          blockquote: ({ children }) => (
            <blockquote className="glass glass-subtle type-callout rounded-2xl border-l-4 border-l-violet-500 px-5 py-4 italic">
              {children}
            </blockquote>
          ),
          code: ({ children, className }) => {
            const inline = !className;
            return inline ? (
              <code className="rounded-md bg-violet-500/12 px-1.5 py-0.5 font-mono text-[0.9em] text-violet-700 dark:text-violet-200">
                {children}
              </code>
            ) : (
              <code className="font-mono text-[14px]">{children}</code>
            );
          },
          pre: ({ children }) => (
            <pre className="overflow-x-auto rounded-2xl border border-white/20 bg-[#151524] p-5 text-[14px] leading-relaxed text-slate-100 dark:bg-black/50">
              {children}
            </pre>
          ),
          img: ({ src, alt }) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={typeof src === "string" ? src : ""} alt={alt ?? ""} loading="lazy"
              className="rounded-2xl border border-white/30" />
          ),
          table: ({ children }) => (
            <div className="overflow-x-auto rounded-2xl border border-white/30">
              <table className="type-subhead w-full">{children}</table>
            </div>
          ),
          th: ({ children }) => <th className="bg-white/30 px-4 py-2.5 text-left font-bold dark:bg-white/10">{children}</th>,
          td: ({ children }) => <td className="border-t border-white/20 px-4 py-2.5">{children}</td>,
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
