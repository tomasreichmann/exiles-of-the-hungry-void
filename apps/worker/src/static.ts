export default {
  async fetch(request, env): Promise<Response> {
    const url = new URL(request.url);
    if (/^\/(?:ui\/)?documents\/[^/]+\/?$/.test(url.pathname) && ["GET", "HEAD"].includes(request.method)) {
      return env.ASSETS.fetch(new Request(new URL("/", url.origin), { method: request.method }));
    }
    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;
