// Google Gemini ile çalışma (ücretsiz plan): GEMINI_API_KEY tanımlıysa kullanılır.
// Yazıları güçlü model, seçim ve denetimi hafif model yapar; böylece günlük ücretsiz hak iki modele bölünür.
// Model adları değiştirilebilir: GitHub'da Settings > Secrets and variables > Actions > Variables.
import { z } from "zod";
import { makeAi } from "./prompts.mjs";

// GEMINI_API_BASE yalnızca testte sahte sunucuya yönlendirmek için.
const API = process.env.GEMINI_API_BASE || "https://generativelanguage.googleapis.com/v1beta/models";
const MODELS = {
  write: process.env.GEMINI_MODEL || "gemini-flash-latest",
  help: process.env.GEMINI_HELPER_MODEL || "gemini-flash-lite-latest",
};
// Ücretsiz planda dakikada birkaç istek hakkı var; istekler arasında bekleyerek sınıra takılmamaya çalışır.
const GAP_MS = { write: 13_000, help: 5_000 };
// Yazı modeli meşgulse uzun beklemek yerine bir denemeden sonra hafif modele geçilir.
const MAX_RETRIES = { write: 1, help: 3 };

// Günlük ücretsiz hak bittiğinde fırlatılır; akış o ana kadar hazırlananları kaydeder.
export class QuotaError extends Error {
  name = "QuotaError";
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const lastCall = { write: 0, help: 0 };

function retryDelay(body) {
  const info = body?.error?.details?.find((detail) => detail["@type"]?.endsWith("RetryInfo"));
  const seconds = Number.parseFloat(info?.retryDelay ?? "");
  return Number.isFinite(seconds) ? seconds * 1000 : 30_000;
}

// Gemini JSON şemasının bir alt kümesini anlar: $schema ve tam sayı sınırları gibi gereksiz alanlar atılır.
function jsonSchema(schema) {
  const clean = (node) => {
    if (Array.isArray(node)) return node.map(clean);
    if (!node || typeof node !== "object") return node;
    return Object.fromEntries(Object.entries(node)
      .filter(([key, value]) => key !== "$schema" && !((key === "minimum" || key === "maximum") && Math.abs(value) >= Number.MAX_SAFE_INTEGER))
      .map(([key, value]) => [key, clean(value)]));
  };
  return clean(z.toJSONSchema(schema, { target: "draft-7" }));
}

const isDaily = (body) => JSON.stringify(body?.error ?? "").includes("PerDay");

async function call(role, request) {
  const key = process.env.GEMINI_API_KEY;
  for (let attempt = 1; ; attempt += 1) {
    const wait = lastCall[role] + GAP_MS[role] - Date.now();
    if (wait > 0) await sleep(wait);
    lastCall[role] = Date.now();
    const response = await fetch(`${API}/${MODELS[role]}:generateContent`, {
      method: "POST",
      // Anahtar adres satırında değil başlıkta gider; böylece günlüklere yazılmaz.
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify(request),
      signal: AbortSignal.timeout(2 * 60_000),
    });
    const body = await response.json().catch(() => null);
    if (response.ok) return { body, model: MODELS[role] };
    const retryable = response.status === 429 || response.status >= 500;
    if (response.status === 429 && isDaily(body)) {
      throw new QuotaError(`${MODELS[role]} için bugünkü ücretsiz hak bitti.`);
    }
    if (!retryable || attempt > MAX_RETRIES[role]) {
      throw new Error(`Gemini (${MODELS[role]}) HTTP ${response.status}: ${body?.error?.message ?? "yanıt yok"}`);
    }
    const delay = Math.min(retryDelay(body), 90_000);
    console.log(`  Gemini meşgul (HTTP ${response.status}), ${Math.round(delay / 1000)} sn bekleniyor…`);
    await sleep(delay);
  }
}

// Yazı modeli üst üste meşgul ya da yanıtsızsa yazı, kaybolmasın diye hafif modelle bir kez daha denenir.
async function callWithFallback(role, request) {
  try {
    return await call(role, request);
  } catch (error) {
    // Günlük hak bittiyse de hafif modelle devam edilir; onun da hakkı biterse akış durur.
    if (role !== "write") throw error;
    console.log(`  ${MODELS.write} yanıt vermedi (${error.message}); ${MODELS.help} ile deneniyor.`);
    return call("help", request);
  }
}

async function ask(schema, system, content, role = "help") {
  const { body, model } = await callWithFallback(role, {
    systemInstruction: { parts: [{ text: system }] },
    contents: [{ role: "user", parts: [{ text: content }] }],
    generationConfig: {
      responseMimeType: "application/json",
      responseJsonSchema: jsonSchema(schema),
      temperature: 0.4,
    },
  });
  const candidate = body?.candidates?.[0];
  const text = candidate?.content?.parts?.filter((part) => !part.thought).map((part) => part.text ?? "").join("");
  const usage = body?.usageMetadata ?? {};
  console.log(`  Gemini (${model}): ${usage.promptTokenCount ?? "?"} girdi, ${usage.candidatesTokenCount ?? "?"} çıktı belirteci`);
  if (!text) throw new Error(`Gemini yanıtı boş (finishReason: ${candidate?.finishReason ?? body?.promptFeedback?.blockReason ?? "?"})`);
  // Şemaya uymayan yanıt kullanılmaz.
  return schema.parse(JSON.parse(text));
}

export const gemini = makeAi(ask);
