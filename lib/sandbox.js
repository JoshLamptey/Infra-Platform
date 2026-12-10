// Adapter for a Judge0-compatible code-execution API. Defaults to the free
// public instance; point SANDBOX_URL at a keyed or self-hosted one to swap.
export class SandboxError extends Error {}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function requestHeaders() {
  const h = { "Content-Type": "application/json" };
  if (process.env.SANDBOX_AUTH_TOKEN) h["X-Auth-Token"] = process.env.SANDBOX_AUTH_TOKEN;
  if (process.env.SANDBOX_RAPIDAPI_KEY) {
    h["X-RapidAPI-Key"] = process.env.SANDBOX_RAPIDAPI_KEY;
    if (process.env.SANDBOX_RAPIDAPI_HOST) h["X-RapidAPI-Host"] = process.env.SANDBOX_RAPIDAPI_HOST;
  }
  return h;
}

function normalize(d) {
  const id = d?.status?.id;
  if (id === 13) throw new SandboxError("the code runner hit an internal error");
  return {
    compileOk: id !== 6,
    compileOutput: d.compile_output ?? "",
    stdout: d.stdout ?? "",
    stderr: d.stderr ?? "",
    exitCode: d.exit_code ?? null,
    timedOut: id === 5,
    timeSec: d.time != null ? Number(d.time) : null,
    status: d?.status?.description ?? "unknown",
  };
}

export async function runCode({ source, stdin = "", cpuSeconds = 5, fetchImpl = fetch } = {}) {
  const base = (process.env.SANDBOX_URL || "https://ce.judge0.com").replace(/\/+$/, "");
  const flags = process.env.SANDBOX_CS_FLAGS ?? "";
  const body = {
    source_code: source,
    language_id: Number(process.env.SANDBOX_CS_LANGUAGE_ID || 51),
    stdin,
    cpu_time_limit: cpuSeconds,
    wall_time_limit: cpuSeconds + 5,
  };
  if (flags) body.compiler_options = flags;
  const headers = requestHeaders();
  const url = `${base}/submissions?base64_encoded=false&wait=true`;
  const post = () =>
    fetchImpl(url, { method: "POST", headers, body: JSON.stringify(body), signal: AbortSignal.timeout(30000) });

  let res;
  try {
    res = await post();
    if (res.status === 422 && body.compiler_options) {
      delete body.compiler_options; // some instances disallow custom flags
      res = await post();
    }
  } catch (e) {
    throw new SandboxError(`could not reach the code runner (${e.message})`);
  }
  if (res.status === 429) throw new SandboxError("the code runner is rate-limiting requests; wait a moment and try again");
  if (!res.ok) throw new SandboxError(`the code runner returned HTTP ${res.status}`);

  let data = await res.json();
  const deadline = Date.now() + 40000;
  // wait=true can be disabled on an instance: we then only get a token, so poll for it.
  while (data?.token && (!data.status || data.status.id <= 2)) {
    if (Date.now() > deadline) throw new SandboxError("the code runner took too long to respond");
    await sleep(800);
    const r = await fetchImpl(`${base}/submissions/${data.token}?base64_encoded=false`, { headers });
    if (!r.ok) throw new SandboxError(`the code runner returned HTTP ${r.status} while polling`);
    data = await r.json();
  }
  return normalize(data);
}
