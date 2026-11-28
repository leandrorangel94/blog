import { ViewsEnv, handleRequest } from './views';

/** Entrada do Cloudflare Worker: atende /api/* e repassa o resto aos assets estáticos. */
export default {
  fetch(request: Request, env: ViewsEnv, ctx: { waitUntil(promise: Promise<unknown>): void }): Promise<Response> {
    return handleRequest(request, env, { waitUntil: (promise) => ctx.waitUntil(promise) });
  },
};
