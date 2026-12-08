// Edge Function "social" – die eigentliche Logik steht in handler.ts.
import { handler } from "./handler.ts";

Deno.serve(handler);
