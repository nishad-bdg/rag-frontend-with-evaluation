// Pure helpers for the evaluation page.
import type { QuestionResult } from "./api.ts";

type Row = { chunk_size: number; k: number };

export const unique = (values: number[]) => [...new Set(values)].sort((a, b) => a - b);

/** One line per chunk size, with a value for every k. */
export function toSeries<T extends Row>(rows: T[], metric: keyof T) {
  const ks = unique(rows.map((row) => row.k));
  return unique(rows.map((row) => row.chunk_size)).map((size) => ({
    name: `${size} chars`,
    values: ks.map((k) => {
      const row = rows.find((r) => r.chunk_size === size && r.k === k);
      return (row?.[metric] ?? null) as number | null;
    }),
  }));
}

/** A question passes if it was answered correctly, or refused when the document has no answer. */
export function passed(result: QuestionResult) {
  return result.expected === null ? result.abstained : result.correct && !result.abstained;
}

export const format = (value: number | null | undefined) =>
  value === null || value === undefined ? "–" : value.toFixed(2);
