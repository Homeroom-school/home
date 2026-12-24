// Runs the unchanged AI function in Deno on a free local port. The function
// calls Deno.serve without an address, which would listen on every network.
const serve = Deno.serve
Deno.serve = ((handler: Deno.ServeHandler) => serve({ hostname: '127.0.0.1', port: 0 }, handler)) as typeof Deno.serve

await import('../../supabase/functions/ai-assistant/index.ts')
