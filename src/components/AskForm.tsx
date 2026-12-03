"use client";

import { useState } from "react";

import { askQuestion, type QueryResponse } from "@/lib/api";
import { useRequest } from "@/lib/useRequest";

type Entry = QueryResponse & { question: string };

export function AskForm() {
  const [question, setQuestion] = useState("");
  const [k, setK] = useState(4);
  const [history, setHistory] = useState<Entry[]>([]);
  const { pending, error, run } = useRequest(async (asked: string) => {
    const result = await askQuestion(asked, k);
    setHistory((entries) => [{ question: asked, ...result }, ...entries]);
    setQuestion("");
  });

  return (
    <div className="flex flex-col gap-4">
      <form
        className="card"
        onSubmit={(event) => {
          event.preventDefault();
          if (question.trim() && !pending) run(question.trim());
        }}
      >
        <label className="flex flex-col gap-2 font-semibold">
          Ask a question
          <textarea
            className="field font-normal"
            rows={3}
            maxLength={2000}
            required
            placeholder="What would you like to know about your documents?"
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            onKeyDown={(event) => {
              // Enter sends, Shift+Enter makes a new line; not while an input method is composing
              if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                event.preventDefault();
                event.currentTarget.form?.requestSubmit();
              }
            }}
          />
        </label>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="flex items-center gap-2 text-sm text-muted">
            Chunks to retrieve (k)
            <select className="field py-1" value={k} onChange={(event) => setK(Number(event.target.value))}>
              {[1, 2, 4, 8].map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
          </label>
          <button className="button" disabled={pending}>
            {pending ? "Thinking…" : "Ask"}
          </button>
        </div>
        <p className="text-xs text-muted">Each question is answered on its own, without earlier ones.</p>
        {error && <p role="alert" className="error">{error}</p>}
      </form>

      <div aria-live="polite" className="flex flex-col gap-4">
        {history.length === 0 && !pending && (
          <p className="text-center text-sm text-muted">Answers and their sources appear here.</p>
        )}
        {history.map((entry, position) => (
          <article key={history.length - position} className="card">
            <h3 className="font-semibold">{entry.question}</h3>
            <p className="whitespace-pre-wrap">{entry.answer}</p>
            {entry.sources.length > 0 && (
              <details className="text-sm">
                <summary className="cursor-pointer text-muted">
                  {entry.sources.length} retrieved source(s)
                </summary>
                <ul className="mt-2 flex flex-col gap-2">
                  {entry.sources.map((source, index) => (
                    <li key={index} className="rounded-md border border-line p-2">
                      <strong className="break-all">{source.source}</strong>
                      {/* the backend counts pages from 0 */}
                      {source.page !== null && `, page ${source.page + 1}`}
                      <p className="text-muted">{source.snippet}</p>
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
