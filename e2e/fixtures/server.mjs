// Fixture server standing in for itunes.apple.com during end-to-end tests (ADR-0010).
// The app's server fetches are pointed here through ITUNES_API_BASE_URL. Podcast 999 always
// fails, to exercise the browser-side fallback; the browser's own calls are mocked in the tests.
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";

const PORT = Number(process.env.FIXTURE_PORT ?? 3101);
const fixture = (name) => readFile(new URL(`./${name}`, import.meta.url), "utf8");

function send(response, status, body) {
  response.writeHead(status, { "content-type": "application/json; charset=utf-8" });
  response.end(body);
}

createServer(async (request, response) => {
  const url = new URL(request.url ?? "/", `http://localhost:${PORT}`);

  if (url.pathname === "/health") return send(response, 200, "{}");
  if (url.pathname.startsWith("/audio/")) {
    // A short silent clip so the native player can load metadata without the network.
    response.writeHead(200, { "content-type": "audio/wav", "accept-ranges": "none" });
    return response.end(await readFile(new URL("./silence.wav", import.meta.url)));
  }
  if (url.pathname.startsWith("/art/")) {
    // A flat placeholder square so artwork requests succeed without touching the network.
    response.writeHead(200, { "content-type": "image/png" });
    return response.end(await readFile(new URL("./art.png", import.meta.url)));
  }
  if (url.pathname.startsWith("/us/rss/toppodcasts/")) {
    return send(response, 200, await fixture("top-podcasts.json"));
  }
  if (url.pathname === "/lookup") {
    const id = url.searchParams.get("id") ?? "";
    if (id === "999") return send(response, 500, "{}");
    if (!/^\d+$/.test(id)) return send(response, 400, "{}");
    try {
      return send(response, 200, await fixture(`lookup-${id}.json`));
    } catch {
      return send(response, 404, "{}");
    }
  }
  return send(response, 404, "{}");
}).listen(PORT, () => {
  console.log(`Fixture server listening on ${PORT}`);
});
