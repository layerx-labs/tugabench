import type { ChatMessage } from "./client.ts";
import type { LoadedItem } from "./datasets.ts";

export const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/** Builds the messages sent to the model under test. Answer-format instructions are in PT-PT. */
export function buildMessages(systemPrompt: string, item: LoadedItem): ChatMessage[] {
  let user = item.input;
  if (item.scorer === "mcq" && item.choices) {
    const opts = item.choices.map((c, i) => `${LETTERS[i]}) ${c}`).join("\n");
    user = `${item.input}\n\n${opts}\n\nExplica brevemente o teu raciocínio e termina com uma linha no formato "Resposta: X", em que X é a letra da opção correta.`;
  } else if (item.scorer === "exact") {
    user = `${item.input}\n\nTermina com uma linha no formato "Resposta: <valor>".`;
  }
  const messages: ChatMessage[] = [];
  if (systemPrompt.trim()) messages.push({ role: "system", content: systemPrompt });
  messages.push({ role: "user", content: user });
  return messages;
}
