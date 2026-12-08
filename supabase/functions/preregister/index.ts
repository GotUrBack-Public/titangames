// Edge Function "preregister" – die eigentliche Logik steht in handler.ts.
import { handler } from "./handler.ts";

Deno.serve(handler);
