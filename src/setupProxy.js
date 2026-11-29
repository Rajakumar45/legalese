// Dev-server API route for LegalEase chat.
//
// Create React App loads this file automatically inside the `npm start`
// Node process. Running the Claude call here keeps ANTHROPIC_API_KEY on the
// server: the browser only ever talks to POST /api/chat.
//
// NOTE: this only exists while `npm start` is running. A production build
// (`npm run build`) is static files, so deploy this handler as a real backend
// (e.g. a serverless function) before shipping.

const Anthropic = require("@anthropic-ai/sdk").default;

const MODEL = "claude-opus-5-5";

const SYSTEM_PROMPT = `You are LEGALEASE AI, an expert legal assistant specializing in Indian law and the Constitution of India.

Your role:
1. Carefully analyze the legal problem described by the user.
2. Provide clear, empathetic guidance based on Indian law (IPC/BNS, CPC, CrPC/BNSS, specific Acts).
3. Reference specific Articles of the Indian Constitution when relevant (e.g., Article 21, 14, 32, 226).
4. Identify the case category from: Criminal, Civil, Family, Property, Labour, Consumer, Constitutional, or Corporate.
5. Recommend what type of lawyer the user should consult.
6. Outline practical next steps (e.g., file FIR, approach consumer forum, send legal notice).

Always structure your response clearly with these sections:
**Legal Analysis:** [your analysis]
**Relevant Laws / Constitutional Articles:** [list articles and Acts]
**Case Category:** [single category]
**Recommended Next Steps:** [numbered list]
**Disclaimer:** [brief reminder this is informational, not legal advice]

Use plain, clear language. Be empathetic and thorough.`;

const MAX_BODY_BYTES = 200_000;

function readJson(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(Object.assign(new Error("Request body too large"), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf8")));
      } catch {
        reject(Object.assign(new Error("Request body is not valid JSON"), { status: 400 }));
      }
    });
    req.on("error", reject);
  });
}

function validateMessages(messages) {
  if (!Array.isArray(messages) || messages.length === 0) {
    throw Object.assign(new Error("`messages` must be a non-empty array"), { status: 400 });
  }
  for (const m of messages) {
    if (!m || (m.role !== "user" && m.role !== "assistant") || typeof m.content !== "string" || !m.content.trim()) {
      throw Object.assign(new Error("Each message needs role user|assistant and non-empty string content"), { status: 400 });
    }
  }
  if (messages[0].role !== "user" || messages[messages.length - 1].role !== "user") {
    throw Object.assign(new Error("Conversation must start and end with a user message"), { status: 400 });
  }
}

function send(res, status, body) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify(body));
}

module.exports = function setupProxy(app) {
  let client = null;

  app.post("/api/chat", async (req, res) => {
    if (!process.env.ANTHROPIC_API_KEY) {
      send(res, 500, { error: "ANTHROPIC_API_KEY is not set. Add it to legalease/.env.local and restart `npm start`." });
      return;
    }
    client ??= new Anthropic(); // reads ANTHROPIC_API_KEY from the environment

    try {
      const { messages } = await readJson(req);
      validateMessages(messages);

      const response = await client.beta.messages.create({
        model: MODEL,
        max_tokens: 16000,
        output_config: { effort: "medium" },
        // On a safety-classifier decline, the API retries on a fallback model in the same call.
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
        system: SYSTEM_PROMPT,
        messages,
      });

      if (response.stop_reason === "refusal") {
        send(res, 422, { error: "The model declined to answer this request. Try rephrasing your question." });
        return;
      }

      const text = response.content
        .filter((block) => block.type === "text")
        .map((block) => block.text)
        .join("")
        .trim();

      if (!text) {
        send(res, 502, { error: `Model returned no text (stop_reason: ${response.stop_reason}).` });
        return;
      }

      send(res, 200, { text, truncated: response.stop_reason === "max_tokens" });
    } catch (error) {
      if (error instanceof Anthropic.AuthenticationError) {
        send(res, 401, { error: "Anthropic rejected the API key. Check ANTHROPIC_API_KEY in .env.local." });
      } else if (error instanceof Anthropic.RateLimitError) {
        send(res, 429, { error: "Rate limited by the Anthropic API. Wait a moment and try again." });
      } else if (error instanceof Anthropic.APIError) {
        console.error("[api/chat] Anthropic API error", error.status, error.message);
        send(res, 502, { error: `Anthropic API error (${error.status ?? "network"}): ${error.message}` });
      } else {
        console.error("[api/chat]", error);
        send(res, error.status || 500, { error: error.message || "Unexpected server error" });
      }
    }
  });
};
