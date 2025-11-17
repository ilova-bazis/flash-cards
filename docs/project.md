# Project outline for Real Estate Flashcards (Next.js) app

## Product Goals
- Help users learn and retain real-estate vocabulary efficiently.
- Support quick review (cram mode) and long-term memory (spaced repetition).
- Stay in sync with the server glossary so new and updated terms appear automatically.

## Personas
- Learner (no sign-in): quick study, local progress only.
- Member (signed-in): cross-device sync, detailed analytics.
- Editor/Admin: upload new glossaries, fix terms, manage decks.

## Content Model (MVP)
- Card: `{ id, term, definition, tags[], letter, createdAt, updatedAt }`
- Deck: `{ id, name, description, filter (e.g., letter: "A"), size }`
- Review (if SRS enabled): `{ id, cardId, userId?, dueAt, ease, interval, reps, lapses, lastResult }`

Server data includes `term` and `definition`; derive `letter = term[0].toUpperCase()` before serving to clients. Optional tags can come later (e.g., "Finance", "Contracts", "Zoning").

## Core Features (MVP)
1. Decks by letter: A–Z decks auto-generated from the glossary.
   - Includes a "Random Mix" deck that shuffles cards across all letters for quick variety.
2. Study Modes
   - Flash: show term → reveal definition (or reverse).
   - Quiz: multiple choice (1 correct + 3 distractors).
   - Cram: unscored, rapid flipping.
   - Exam questions: dedicated question bank with explanations for licensing prep.
3. Search and filter: fuzzy search by term/definition; filter by letter or tag.
4. Progress tracking
   - Local (anonymous): stored in localStorage/IndexedDB.
   - Metrics: total studied, accuracy, streak, surfaced on dashboard cards and in-session toolbar.
5. Server sync
   - Fetch decks and cards from the API on first load.
   - Background refresh to pick up newly published terms.
6. Responsive UI: mobile-first, keyboard shortcuts on desktop.
7. Accessibility: focus states, ARIA, color contrast, screen-reader friendly.

## SRS (Spaced Repetition) – Optional for MVP, core for v1.1
- Algorithm: SM-2 (Anki-style).
- Review grading: 0–5 mapped to actions (Again/Hard/Good/Easy).
- Fields: ease, interval, dueAt, reps, lapses.
- Daily queue: due cards first, then new cards (daily new cap).

## Non-Functional Requirements
- Stack: Next.js 16 App Router, TypeScript, Tailwind CSS.
- State: MVP relies on React server components, client hooks, and Next Server Actions; adopt Zustand or React Query post-MVP if sync complexity grows.
- Storage:
  - MVP: local only.
  - v1.1+: Postgres (Prisma) or Supabase for auth and sync.
- Performance: static generation for decks; lightweight client bundles; image-free.
- PWA (nice-to-have): installable, offline study (cache JSON + UI).
- i18n (future): English now, multi-language decks later.

## Routes & UX Flow
- `/` Dashboard: decks (A–Z), resume last session, search bar.
- `/deck/[letter]` Deck overview: list, counts, “Study” buttons (Flash/Quiz).
- `/study/[mode]/[letter]` Study session: card viewer → input → result.
- Background sync kicks off on `/`; manual "Sync now" action lives in the StudyToolbar.
- `/profile` (signed-in): progress, streaks, SRS settings.
- `/admin` (future): edit terms, merge/rename, tag management.

## UI Components (Tailwind-first)
- DeckCard, CardViewer, AnswerReveal, MCQ, StudyToolbar.
- ProgressBar, StreakPill, DueCounter.
- SyncButton, SyncStatus, Toast.
- CommandPalette (`⌘K`) for quick search/jump.

## Data & APIs
- Card JSON (example):

```json
{
  "id": "a-acceleration-clause",
  "term": "Acceleration Clause",
  "definition": "A loan provision giving the lender the right to demand immediate repayment if the borrower defaults.",
  "letter": "A",
  "tags": ["Finance", "Loans"]
}
```

- Study session payloads:
  - `GET /api/decks/[letter]/cards?limit=50&mode=flash`
  - `POST /api/reviews` with `{ cardId, grade, durationMs }` (if SRS)

## Sync Pipeline
1. Request the latest deck snapshot from the server API.
2. Normalize response: trim whitespace, collapse spaces, ensure derived letter and tags.
3. Diff against local data; merge updates and remove retired cards.
4. Persist to local IndexedDB (offline cache) or server DB for signed-in users.
5. Show sync status: last updated timestamp, new/changed/removed counts.

## Keyboard Shortcuts
- Reveal: Space; Next: →; Previous: ←
- Grade: 1 Again, 2 Hard, 3 Good, 4 Easy
- Flip term/definition: F
- Exit session: Esc

## Telemetry (Optional, Privacy-First)
- Session events (start/complete, time per card, accuracy).
- Error logs for import and SRS.

## Security & Privacy
- No PII in analytics; opt-in sync only.
- Server validates API responses, signs deck payloads, and rate-limits sync calls.

## Testing & QA
- Unit: parser, scheduler (SM-2 math), deck filters.
- E2E (Playwright): import flow, flash/quiz sessions, keyboard controls.
- Accessibility checks (axe).

## MVP Acceptance Criteria
- App fetches decks from the server → A–Z decks appear with counts.
- Study Flash mode for any letter; reveal/next works with keyboard.
- Quiz mode produces plausible distractors from same letter (no duplicates).
- Search instantly finds terms; filters by letter.
- Local progress is persisted and visible on revisit.

## Post-MVP Roadmap
- SM-2 SRS with daily due queue.
- User auth and cloud sync (Supabase/NextAuth).
- Tag-based decks (Finance, Lending, Contracts, Zoning).
- PWA offline support.
- Audio TTS (pronunciations).
- “Mix mode” (term→def and def→term shuffle).
- Streaks, achievements, spaced “remind me” notifications.

If this looks good, I can generate:
- A Next.js starter (app router + Tailwind CSS).
- The data sync layer that pulls decks from your server API.
- A Flash/Quiz study session scaffold with keyboard shortcuts.
