# TS remote debug in Docker

Debug Node in container. Breakpoints in `.ts`. Two ways to run. Two demos.

| Demo | What | Trigger |
|------|------|---------|
| **Server** | HTTP stays up | `curl` |
| **Script** | runs once, exits | F5 Continue |

Both use port **9229** inspector. Run one at a time.

VS Code configs: **Attach: server** / **Attach: script**  
(or **Docker: server start + attach** / **Docker: script start + attach** for compose one-shot)

---

## Pick path

| | **A: docker build + run** | **B: docker compose** |
|---|---|---|
| Use when | fixed image, prod-like, no mount | dev, mount source, rebuild on start |
| Code in container | baked at build | bind-mount `.:/app` |
| Breakpoints after attach | yes, if local `src/` matches image | yes, always |
| Change TS after start | rebuild image | edit file, restart compose |

---

## A — docker build + run

Code frozen in image. No volume. Set breakpoints **after** attach — works if local `src/` same as build.

### Server

```bash
pnpm docker:build
pnpm docker:run:server
```

Wait for:

```text
Debugger listening on ws://0.0.0.0:9229/...
Server listening on http://0.0.0.0:3000
```

1. F5 → **Attach: server**
2. Set breakpoint in `src/services/greeting.ts` (after attach OK)
3. Trigger:

```bash
curl "http://localhost:3000/hello?name=remote%20debugger"
```

Hit breakpoint in TS. Step `buildGreeting`.

### Script

```bash
pnpm docker:build          # skip if image exists
pnpm docker:run:script
```

Wait for `Debugger listening on…`. Process frozen (`--inspect-brk`).

1. F5 → **Attach: script**
2. Set breakpoint in `src/services/user-report.ts` (e.g. `byRole` loop)
3. F5 Continue → hits breakpoint → finish → JSON report prints

### Literal commands

```bash
# server
docker build -t ts-example .
docker run --rm -p 3000:3000 -p 9229:9229 --name ts-example-server ts-example

# script
docker build -t ts-example .
docker run --rm -p 9229:9229 --name ts-example-script ts-example \
  node --inspect-brk=0.0.0.0:9229 dist/scripts/process-users.js

# stop
pnpm docker:stop
```

---

## B — docker compose

Mount source. Rebuilds `tsc` on every start. Proven path.

### Server

```bash
pnpm docker:up
```

Wait for debugger + server logs.

1. F5 → **Attach: server** (or **Docker: server start + attach**)
2. Set breakpoint in `src/services/greeting.ts`
3. Trigger:

```bash
curl "http://localhost:3000/hello?name=remote%20debugger"
```

### Script

```bash
pnpm docker:up:script
```

Wait for `Debugger listening on…`.

1. F5 → **Attach: script** (or **Docker: script start + attach**)
2. Set breakpoint in `src/services/user-report.ts`
3. F5 Continue → breakpoint → done

### Stop

```bash
pnpm docker:down
```

---

## Breakpoint flow (both paths)

Same order every time:

1. Start container
2. Attach debugger (F5)
3. **Then** set breakpoints in `.ts`
4. Trigger (curl or Continue)

Why TS breakpoints work without mount (path A):

| Piece | Job |
|-------|-----|
| `sourceMap: true` | `.js.map` at build |
| `NODE_OPTIONS=--enable-source-maps` | Node reads maps |
| `localRoot` / `remoteRoot` | host ↔ `/app` |
| local `src/` matches build | adapter binds lines |

Changed code after `docker build`? Rebuild image.

---

## Node flags

| Demo | Flag | Why |
|------|------|-----|
| Server | `--inspect=0.0.0.0:9229` | wait for req |
| Script | `--inspect-brk=0.0.0.0:9229` | freeze until attach |

---

## Files

| File | Job |
|------|-----|
| `Dockerfile` | build image, server CMD |
| `docker-compose.yml` | server + script services |
| `src/services/greeting.ts` | server breakpoint target |
| `src/services/user-report.ts` | script breakpoint target |
| `src/scripts/process-users.ts` | script entry |
| `.vscode/launch.json` | attach configs |

---

## Local (no Docker)

```bash
pnpm build
pnpm start:debug          # server → Attach: server → curl
pnpm script:debug         # script → Attach: script → F5
```

---

## Troubles

| Problem | Fix |
|---------|-----|
| Hollow breakpoints | wait for `Debugger listening`; check `remoteRoot` = `/app` |
| Path A stale code | `pnpm docker:build` again |
| Script exits early | use script cmd (`--inspect-brk`), attach before Continue |
| Port 9229 busy | one demo at a time; `lsof -i :9229` |
| Hits `.js` not `.ts` | check `sourceMap: true` + `NODE_OPTIONS=--enable-source-maps` |
