# DocChat

Upload a document (PDF, Word, TXT, JPG, JPEG, PNG), then ask questions about it.
Built with Next.js, TypeScript and Tailwind CSS.

## Run

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Connect your backend

- `app/api/upload/route.ts` – extract text from the file (pdf-parse, mammoth, OCR for images), store it, return a real `documentId`.
- `app/api/chat/route.ts` – retrieve the document's content and call your model, return `{ answer }`.

Chat history is stored in the browser (`localStorage`). Colors are defined in `app/globals.css`.

## Animation libraries

| Library | Used for |
| --- | --- |
| `framer-motion` | Page transitions, message entrance, suggestion cards, history list add/remove |
| `gsap` + `@gsap/react` | Upload-screen entrance timeline, floating illustration, sidebar count-up numbers |
| `lottie-web` | Typing indicator and the upload success check (`lib/lottie/*.json`) |

All of them respect `prefers-reduced-motion`.
