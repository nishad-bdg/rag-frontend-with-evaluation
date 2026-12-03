"use client";

import { useState } from "react";

import { ingestFile } from "@/lib/api";
import { useRequest } from "@/lib/useRequest";

export function UploadForm() {
  const [file, setFile] = useState<File>();
  const [uploaded, setUploaded] = useState<{ filename: string; chunks: number }[]>([]);
  const { pending, error, run } = useRequest(async (selected: File) => {
    const result = await ingestFile(selected);
    setUploaded((list) => [result, ...list]);
    setFile(undefined); // avoids storing the same file twice with a second click
  });

  return (
    <section className="card">
      <h2 className="font-semibold">Documents</h2>
      <form
        className="flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          if (file) run(file);
        }}
      >
        <label
          className="flex cursor-pointer flex-col items-center gap-1 rounded-lg border-2 border-dashed border-line p-6 text-center text-sm focus-within:border-accent hover:border-accent"
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            setFile(event.dataTransfer.files[0]);
          }}
        >
          <span className="break-all font-medium">{file ? file.name : "Drop a file here or browse"}</span>
          <span className="text-muted">PDF, TXT or MD, up to 10 MB</span>
          <input
            type="file"
            accept=".pdf,.txt,.md"
            className="sr-only"
            onChange={(event) => {
              setFile(event.target.files?.[0]);
              event.target.value = "";
            }}
          />
        </label>
        <button className="button" disabled={pending || !file}>
          {pending ? "Uploading…" : "Upload"}
        </button>
      </form>
      {error && <p role="alert" className="error">{error}</p>}
      <ul aria-live="polite" className="flex flex-col gap-1 text-sm">
        {uploaded.map((item, index) => (
          <li key={uploaded.length - index} className="flex justify-between gap-2">
            <span className="break-all">✓ {item.filename}</span>
            <span className="shrink-0 text-muted">{item.chunks} chunk(s)</span>
          </li>
        ))}
      </ul>
      <p className="text-xs text-muted">Shows uploads from this visit only.</p>
    </section>
  );
}
