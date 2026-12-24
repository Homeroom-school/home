# Assistant name: design

Change one word in `SYSTEM_PROMPT` in `supabase/functions/ai-assistant/index.ts`. Remove the assistant's prompt from the list of places that keep the old name in `product.md`.

## Review against `privacy.md`

- **Names and student notes:** still never sent. The prompt is fixed text and contains no family information.
- **Context sent:** still only today's date and the grade level.
- **Daily message cap:** unchanged, and still on the server.
- **Child-facing gate:** doesn't apply. Only parents use the assistant.
