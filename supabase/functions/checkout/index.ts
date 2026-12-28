import { checkout } from '../_shared/pass.js';
Deno.serve((req) => checkout(req, Deno.env.toObject()));
