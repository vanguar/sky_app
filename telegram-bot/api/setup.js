// Vercel Function: see lib/app.js.
import { handle } from '../lib/app.js';

export const GET = (request) => handle(request);
export const POST = (request) => handle(request);
export const OPTIONS = (request) => handle(request);
