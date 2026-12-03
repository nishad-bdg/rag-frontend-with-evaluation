import { AskForm } from "@/components/AskForm";
import { UploadForm } from "@/components/UploadForm";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-6">
      <h1 className="text-2xl font-bold">Ask your documents</h1>
      <div className="grid items-start gap-4 md:grid-cols-[20rem_1fr]">
        <UploadForm />
        <AskForm />
      </div>
    </main>
  );
}
