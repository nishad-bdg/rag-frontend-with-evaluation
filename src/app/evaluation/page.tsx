import type { Metadata } from "next";

import { EvaluationDashboard } from "@/components/EvaluationDashboard";

export const metadata: Metadata = { title: "Evaluation · DocQ&A" };

export default function EvaluationPage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-6">
      <h1 className="text-2xl font-bold">Evaluation</h1>
      <EvaluationDashboard />
    </main>
  );
}
