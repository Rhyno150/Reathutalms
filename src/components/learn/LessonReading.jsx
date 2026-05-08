import React from "react";
import ReactMarkdown from "react-markdown";

export default function LessonReading({ content }) {
  if (!content) {
    return <p className="text-slate-500">No reading content available.</p>;
  }

  return (
    <div className="max-w-3xl mx-auto">
      <ReactMarkdown
        components={{
          h1: ({ children }) => (
            <h1 className="text-3xl font-bold text-slate-900 mb-2 mt-0 leading-tight">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <div className="mt-10 mb-5">
              <div className="flex items-center gap-3">
                <div className="w-1 h-6 bg-blue-600 rounded-full flex-shrink-0" />
                <h2 className="text-xl font-bold text-slate-800 m-0">{children}</h2>
              </div>
            </div>
          ),
          h3: ({ children }) => (
            <h3 className="text-lg font-semibold text-slate-700 mt-7 mb-3">{children}</h3>
          ),
          p: ({ children }) => (
            <p className="text-slate-600 leading-7 text-base mb-5">{children}</p>
          ),
          strong: ({ children }) => (
            <strong className="font-semibold text-slate-800">{children}</strong>
          ),
          ul: ({ children }) => (
            <ul className="my-4 space-y-2 pl-0 list-none">{children}</ul>
          ),
          ol: ({ children }) => (
            <ol className="my-4 space-y-3 pl-0 list-none counter-reset-item">{children}</ol>
          ),
          li: ({ children, ordered }) => (
            <li className="flex items-start gap-3 text-slate-600 leading-7">
              <span className="mt-2 w-2 h-2 rounded-full bg-blue-500 flex-shrink-0" />
              <span>{children}</span>
            </li>
          ),
          blockquote: ({ children }) => (
            <div className="my-6 flex gap-4 bg-blue-50 border border-blue-100 rounded-xl p-5">
              <div className="w-1 bg-blue-500 rounded-full flex-shrink-0" />
              <div className="text-blue-900 text-sm leading-7">{children}</div>
            </div>
          ),
          code: ({ inline, children }) =>
            inline ? (
              <code className="bg-slate-100 text-blue-700 px-1.5 py-0.5 rounded text-sm font-mono">
                {children}
              </code>
            ) : (
              <pre className="bg-slate-900 text-slate-100 rounded-xl p-5 overflow-x-auto my-6 text-sm font-mono leading-relaxed shadow-md">
                <code>{children}</code>
              </pre>
            ),
          table: ({ children }) => (
            <div className="my-6 overflow-x-auto rounded-xl border border-slate-200 shadow-sm">
              <table className="min-w-full text-sm">{children}</table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="bg-slate-800 text-white">{children}</thead>
          ),
          th: ({ children }) => (
            <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-300">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="px-5 py-3.5 text-slate-600 border-b border-slate-100">{children}</td>
          ),
          tr: ({ children }) => (
            <tr className="even:bg-slate-50 hover:bg-blue-50/50 transition-colors">{children}</tr>
          ),
          hr: () => <hr className="my-8 border-slate-100" />,
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}