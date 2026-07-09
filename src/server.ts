import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { buildGreeting } from "./services/greeting.js";

const PORT = Number(process.env.PORT ?? 3000);

function readName(request: IncomingMessage): string {
  const url = new URL(request.url ?? "/", `http://${request.headers.host ?? "localhost"}`);
  return url.searchParams.get("name") ?? "debugger";
}

function sendJson(response: ServerResponse, statusCode: number, body: unknown): void {
  response.writeHead(statusCode, { "content-type": "application/json" });
  response.end(JSON.stringify(body));
}

export function createAppServer() {
  return createServer((request, response) => {
    if (request.url?.startsWith("/health")) {
      sendJson(response, 200, { status: "ok" });
      return;
    }

    if (request.url?.startsWith("/hello")) {
      const name = readName(request);
      const message = buildGreeting({ name });

      sendJson(response, 200, {
        message,
        debugHint: "Set a breakpoint in src/services/greeting.ts and curl this route.",
      });
      return;
    }

    sendJson(response, 404, { error: "Not found. Try GET /hello?name=YourName" });
  });
}

export function startServer() {
  const server = createAppServer();

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
    console.log(`Try: curl "http://localhost:${PORT}/hello?name=Remote%20Debugger"`);
  });

  return server;
}
