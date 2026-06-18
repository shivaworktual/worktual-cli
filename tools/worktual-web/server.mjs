#!/usr/bin/env node

import { spawn } from "node:child_process";
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const publicDir = path.join(__dirname, "public");
const repoRoot = path.resolve(__dirname, "..", "..");
const localDebugCli = path.join(repoRoot, "codex-rs", "target", "debug", "worktual-cli");

const args = process.argv.slice(2);
const portArgIndex = args.indexOf("--port");
const port =
  portArgIndex >= 0 && args[portArgIndex + 1]
    ? Number(args[portArgIndex + 1])
    : Number(process.env.PORT || 3117);

const defaultCli =
  process.env.WORKTUAL_CLI_BIN || (existsSync(localDebugCli) ? localDebugCli : "worktual-cli");

function json(res, status, body) {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "content-length": Buffer.byteLength(payload),
  });
  res.end(payload);
}

async function readJson(req) {
  let body = "";
  for await (const chunk of req) {
    body += chunk;
    if (body.length > 1024 * 1024) {
      throw new Error("Request body is too large.");
    }
  }
  return body ? JSON.parse(body) : {};
}

function isDirectory(candidate) {
  try {
    return statSync(candidate).isDirectory();
  } catch {
    return false;
  }
}

function resolveFolder(folder) {
  if (typeof folder !== "string" || folder.trim() === "") {
    throw new Error("Folder path is required.");
  }
  const cleaned = folder.trim().replace(/^Folder:\s*/i, "");
  const resolved = path.resolve(cleaned);
  if (!isDirectory(resolved)) {
    throw new Error(`Folder does not exist or is not a directory: ${resolved}`);
  }
  return resolved;
}

function cliArgsFor(prompt) {
  return ["exec", prompt];
}

function runCli({ folder, prompt, cliBinary }) {
  return new Promise((resolve) => {
    const startedAt = Date.now();
    const child = spawn(cliBinary || defaultCli, cliArgsFor(prompt), {
      cwd: folder,
      env: process.env,
      shell: false,
    });

    let stdout = "";
    let stderr = "";

    child.stdout.on("data", (chunk) => {
      stdout += chunk.toString();
    });
    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });
    child.on("error", (error) => {
      resolve({
        ok: false,
        code: null,
        stdout,
        stderr: `${stderr}${error.message}`,
        durationMs: Date.now() - startedAt,
      });
    });
    child.on("close", (code) => {
      resolve({
        ok: code === 0,
        code,
        stdout,
        stderr,
        durationMs: Date.now() - startedAt,
      });
    });
  });
}

async function handleApi(req, res, pathname) {
  if (req.method === "GET" && pathname === "/api/status") {
    json(res, 200, {
      repoRoot,
      defaultFolder: repoRoot,
      defaultCli,
    });
    return;
  }

  if (req.method === "POST" && pathname === "/api/run") {
    try {
      const body = await readJson(req);
      const folder = resolveFolder(body.folder);
      const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
      const cliBinary =
        typeof body.cliBinary === "string" && body.cliBinary.trim()
          ? body.cliBinary.trim()
          : defaultCli;

      if (!prompt) {
        throw new Error("Task prompt is required.");
      }

      const result = await runCli({ folder, prompt, cliBinary });
      json(res, result.ok ? 200 : 500, {
        ...result,
        folder,
        cliBinary,
      });
    } catch (error) {
      json(res, 400, {
        ok: false,
        error: error instanceof Error ? error.message : String(error),
      });
    }
    return;
  }

  json(res, 404, { ok: false, error: "Not found" });
}

async function serveStatic(req, res, pathname) {
  const normalized = pathname === "/" ? "/index.html" : pathname;
  const requested = path.normalize(decodeURIComponent(normalized)).replace(/^(\.\.[/\\])+/, "");
  const filePath = path.join(publicDir, requested);

  if (!filePath.startsWith(publicDir) || !existsSync(filePath)) {
    res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    res.end("Not found");
    return;
  }

  const ext = path.extname(filePath);
  const contentType =
    ext === ".html"
      ? "text/html; charset=utf-8"
      : ext === ".css"
        ? "text/css; charset=utf-8"
        : ext === ".js"
          ? "text/javascript; charset=utf-8"
          : "application/octet-stream";

  res.writeHead(200, { "content-type": contentType });
  createReadStream(filePath).pipe(res);
}

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
    if (url.pathname.startsWith("/api/")) {
      await handleApi(req, res, url.pathname);
      return;
    }
    await serveStatic(req, res, url.pathname);
  } catch (error) {
    json(res, 500, {
      ok: false,
      error: error instanceof Error ? error.message : String(error),
    });
  }
});

server.listen(port, "127.0.0.1", () => {
  console.log(`Worktual local web UI: http://127.0.0.1:${port}`);
  console.log(`Default folder: ${repoRoot}`);
  console.log(`CLI binary: ${defaultCli}`);
});
