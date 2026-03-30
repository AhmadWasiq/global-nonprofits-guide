# Global Nonprofits Guide

An AI-powered web application that helps users navigate the global nonprofit sector. Features an intelligent chat interface with web search and RAG (Retrieval-Augmented Generation) capabilities, user authentication, and document processing.

## Tech Stack

- **Framework:** Next.js 15 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS + Radix UI
- **Database:** PostgreSQL via Supabase
- **Auth:** Supabase Auth
- **AI:** Perplexity API (web search), OpenAI (embeddings), OpenRouter/Gemini 2.5 Pro (text generation)
- **RAG:** LangChain for document chunking and retrieval

## Getting Started

### Prerequisites

- Node.js 18+
- pnpm (recommended) or npm
- A Supabase project (for database and auth)
- API keys for Perplexity, OpenAI, and OpenRouter

### Setup

1. Clone the repository:
   ```bash
   git clone <repo-url>
   cd project/gng-test
   ```

2. Install dependencies:
   ```bash
   pnpm install
   ```

3. Create your environment file by copying the example:
   ```bash
   cp .env.example .env.local
   ```

4. Fill in your API keys and Supabase credentials in `.env.local`. See `.env.example` for all required variables.

5. Set up your Supabase database (see `SUPABASE_SETUP.md` for schema details).

6. Start the development server:
   ```bash
   pnpm dev
   ```

7. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
project/gng-test/
  app/              # Next.js App Router pages and API routes
    api/chat/       # Chat API (Perplexity web search + RAG)
    auth/           # Authentication pages
  components/       # React components (chat interface, UI primitives)
  lib/
    auth/           # Auth context and helpers
    services/       # RAG service, document processing
    supabase/       # Supabase client and database types
  scripts/          # Debug and testing utilities
  public/           # Static assets
```

## Known Issues

- **XSS risk:** `components/chat-interface.tsx` (line 333) uses `dangerouslySetInnerHTML` to render markdown with citations. The `renderMarkdownWithCitations` function should be audited to ensure proper sanitization of user-generated content. Consider using a library like DOMPurify for sanitization.

## License

MIT -- see [LICENSE](../../LICENSE).
