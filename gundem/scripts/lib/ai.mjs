// Claude ile çalışma (ücretli, isteğe bağlı): ANTHROPIC_API_KEY tanımlıysa kullanılır.
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { makeAi } from "./prompts.mjs";

const MODEL = process.env.CLAUDE_MODEL || "claude-opus-5-5";

async function ask(schema, system, content) {
  const client = new Anthropic({ timeout: 10 * 60_000 });
  const message = await client.beta.messages.stream({
    model: MODEL,
    max_tokens: 32_000,
    // Güvenlik sınıflandırıcısı bir isteği reddederse sunucu uygun modele geçer.
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    system,
    output_config: { effort: "high", format: betaZodOutputFormat(schema) },
    messages: [{ role: "user", content }],
  }).finalMessage();
  const { input_tokens: input, output_tokens: output } = message.usage;
  console.log(`  Claude (${message.model}): ${input} girdi, ${output} çıktı belirteci`);
  if (message.stop_reason !== "end_turn" || !message.parsed_output) {
    throw new Error(`Claude yanıtı kullanılamadı (stop_reason: ${message.stop_reason})`);
  }
  return message.parsed_output;
}

export const claude = makeAi(ask);
