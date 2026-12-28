import { webhook } from '../_shared/pass.js';
Deno.serve((req) => webhook(req, Deno.env.toObject()));
