// The only module that talks to the backend.
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export type IngestResponse = { filename: string; chunks: number };
export type Source = { source: string; page: number | null; snippet: string };
export type QueryResponse = { answer: string; sources: Source[] };

type Config = { chunk_size: number; k: number };
export type RetrievalRow = Config & {
  embedding_model: string;
  chunk_overlap: number;
  overlap_ratio: number;
  chunks: number;
  hit_rate: number;
  recall: number;
  precision: number;
  mrr: number;
  ndcg: number;
};
export type AnswerRow = Config & {
  chunk_overlap: number;
  correctness: number | null;
  facts_match: number | null;
  faithfulness: number | null;
  relevance: number | null;
  refusal_accuracy: number | null;
  false_refusals: number | null;
  context_chars: number;
};
export type QuestionResult = Config & {
  question: string;
  expected: string | null;
  answer: string;
  correct: boolean;
  abstained: boolean;
};
export type EvaluationReport = {
  defaults: { embedding_model: string; chunk_size: number; chunk_overlap: number };
  retrieval: RetrievalRow[];
  answers: AnswerRow[];
  questions: QuestionResult[];
};

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(API_URL + path, init);
  } catch {
    // also what a backend 500 looks like: it is sent without CORS headers
    throw new Error("The backend is unreachable or crashed. Check its terminal.");
  }
  const body = await response.json().catch(() => null);
  if (!response.ok || body === null) {
    const detail = body?.detail;
    throw new Error(typeof detail === "string" ? detail : `Request failed (${response.status})`);
  }
  return body as T;
}

export function ingestFile(file: File) {
  const form = new FormData();
  form.append("file", file);
  return request<IngestResponse>("/ingest", { method: "POST", body: form });
}

export function askQuestion(question: string, k = 4) {
  return request<QueryResponse>("/query", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question, k }),
  });
}

export function getHealth() {
  return request<{ status: string }>("/health");
}

export function getEvaluation() {
  return request<EvaluationReport>("/evaluation");
}
