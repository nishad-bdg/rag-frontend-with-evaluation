"use client";

import { useEffect, useState } from "react";

import { Legend, LineChart } from "@/components/LineChart";
import { getEvaluation, type EvaluationReport } from "@/lib/api";
import { format, passed, toSeries, unique } from "@/lib/evaluation";

const RETRIEVAL = [
  ["hit_rate", "Hit rate"],
  ["recall", "Recall"],
  ["precision", "Precision"],
  ["mrr", "MRR"],
  ["ndcg", "nDCG"],
] as const;

const ANSWERS = [
  ["correctness", "Correctness (judge)"],
  ["facts_match", "Key facts present"],
  ["faithfulness", "Faithfulness (judge)"],
  ["relevance", "Relevance (judge)"],
  ["refusal_accuracy", "Refuses unanswerable"],
  ["false_refusals", "False refusals (lower is better)"],
] as const;

export function EvaluationDashboard() {
  const [report, setReport] = useState<EvaluationReport>();
  const [error, setError] = useState<string>();

  useEffect(() => {
    getEvaluation().then(setReport, (reason: Error) => setError(reason.message));
  }, []);

  if (error) return <p role="alert" className="error">{error}</p>;
  if (!report) return <p role="status" className="text-muted">Loading results…</p>;
  return <Results report={report} />;
}

function Results({ report }: { report: EvaluationReport }) {
  const { defaults, retrieval, answers, questions } = report;
  const sizes = unique(answers.map((row) => row.chunk_size));
  const ks = unique(answers.map((row) => row.k));
  const [size, setSize] = useState(sizes.includes(defaults.chunk_size) ? defaults.chunk_size : sizes[0]);
  const [k, setK] = useState(ks.includes(4) ? 4 : ks[0]);
  const [failedOnly, setFailedOnly] = useState(false);

  // charts and tiles compare like with like: the app's embedding model, at the overlap used for answers
  const current = retrieval.filter((row) => row.embedding_model === defaults.embedding_model);
  const charted = current.filter((row) => row.overlap_ratio === 0.2);
  const retrievalRow = charted.find((row) => row.chunk_size === size && row.k === k);
  const answerRow = answers.find((row) => row.chunk_size === size && row.k === k);
  const inConfig = questions.filter((q) => q.chunk_size === size && q.k === k);
  const shown = failedOnly ? inConfig.filter((q) => !passed(q)) : inConfig;
  const models = retrieval.filter(
    (row) => row.chunk_size === defaults.chunk_size && row.chunk_overlap === defaults.chunk_overlap && row.k === 4,
  );

  const tiles = [
    ["Recall", format(retrievalRow?.recall)],
    ["MRR", format(retrievalRow?.mrr)],
    ["nDCG", format(retrievalRow?.ndcg)],
    ["Correctness", format(answerRow?.correctness)],
    ["Faithfulness", format(answerRow?.faithfulness)],
    ["Context chars", answerRow ? Math.round(answerRow.context_chars).toLocaleString() : "–"],
  ];

  return (
    <div className="flex flex-col gap-6">
      <p className="rounded-lg border border-amber-500/60 bg-amber-500/10 p-3 text-sm">
        Read with care: the app&apos;s chunk settings split the test document into only {models[0]?.chunks ?? "a few"} chunks,
        so high scores here say little about larger collections. Results are from the last saved run.
      </p>

      <div className="flex flex-wrap items-center gap-4 text-sm">
        <label className="flex items-center gap-2">
          Chunk size
          <select className="field py-1" value={size} onChange={(e) => setSize(Number(e.target.value))}>
            {sizes.map((value) => <option key={value}>{value}</option>)}
          </select>
        </label>
        <label className="flex items-center gap-2">
          k
          <select className="field py-1" value={k} onChange={(e) => setK(Number(e.target.value))}>
            {ks.map((value) => <option key={value}>{value}</option>)}
          </select>
        </label>
        <span className="text-muted">The app uses chunk size {defaults.chunk_size}.</span>
      </div>

      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {tiles.map(([label, value]) => (
          <div key={label} className="card gap-1">
            <dt className="text-xs text-muted">{label}</dt>
            <dd className="text-2xl font-bold">{value}</dd>
          </div>
        ))}
      </dl>

      <Legend names={sizes.map((value) => `${value} chars`)} />
      {[
        { title: "Retrieval", rows: charted, metrics: RETRIEVAL },
        { title: "Answers", rows: answers, metrics: ANSWERS },
      ].map(({ title, rows, metrics }) => (
        <section key={title} className="flex flex-col gap-3">
          <h2 className="text-lg font-semibold">{title}</h2>
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {metrics.map(([metric, label]) => (
              <LineChart
                key={metric}
                title={label}
                ks={unique(rows.map((row) => row.k))}
                series={toSeries<(typeof rows)[number]>(rows, metric as keyof (typeof rows)[number])}
              />
            ))}
          </div>
        </section>
      ))}

      <div className="grid gap-3 lg:grid-cols-2">
        <section className="card overflow-x-auto">
          <h2 className="font-semibold">Chunk size × overlap (k = 4, nDCG)</h2>
          <table className="data-table">
            <thead>
              <tr>
                <th>Chunk size</th>
                {unique(current.map((r) => r.overlap_ratio)).map((ratio) => <th key={ratio}>{ratio * 100}% overlap</th>)}
              </tr>
            </thead>
            <tbody>
              {sizes.map((chunk) => (
                <tr key={chunk}>
                  <th>{chunk}</th>
                  {unique(current.map((r) => r.overlap_ratio)).map((ratio) => {
                    const value = current.find((r) => r.chunk_size === chunk && r.overlap_ratio === ratio && r.k === 4)?.ndcg;
                    return (
                      <td key={ratio} style={{ background: `color-mix(in srgb, var(--accent) ${(value ?? 0) * 35}%, transparent)` }}>
                        {format(value)}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        <section className="card overflow-x-auto">
          <h2 className="font-semibold">Embedding models (app defaults, k = 4)</h2>
          <table className="data-table">
            <thead>
              <tr>
                <th>Model</th>
                {RETRIEVAL.map(([key, label]) => <th key={key}>{label}</th>)}
              </tr>
            </thead>
            <tbody>
              {models.map((row) => (
                <tr key={row.embedding_model}>
                  <th>{row.embedding_model}</th>
                  {RETRIEVAL.map(([key]) => <td key={key}>{format(row[key])}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>

      <section className="card overflow-x-auto">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-semibold">
            Questions at chunk size {size}, k = {k}: {inConfig.filter(passed).length} of {inConfig.length} passed
          </h2>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={failedOnly} onChange={(e) => setFailedOnly(e.target.checked)} />
            Failed only
          </label>
        </div>
        <table className="data-table">
          <thead>
            <tr>
              <th>Result</th>
              <th>Question</th>
              <th>Expected</th>
              <th>Answer</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((q) => (
              <tr key={q.question}>
                <td className="whitespace-nowrap">{passed(q) ? "✅ Pass" : "❌ Fail"}</td>
                <td>{q.question}</td>
                <td className="text-muted">{q.expected ?? "Should say it doesn't know"}</td>
                <td>{q.answer}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {shown.length === 0 && <p className="text-sm text-muted">No failed questions for this setting.</p>}
      </section>
    </div>
  );
}
