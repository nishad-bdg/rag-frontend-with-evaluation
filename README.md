# rag-frontend

Next.js UI for `../rag-backend`.

```bash
pnpm install
pnpm dev
```

Open http://localhost:3000 to ask questions, or `/evaluation` for the saved evaluation results. Start the backend first (`uv run fastapi dev` in `../rag-backend`).

To use a backend somewhere other than `http://localhost:8000`, copy `.env.example` to `.env.local` and edit it.

Tests: `pnpm test`
