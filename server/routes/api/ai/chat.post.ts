import { useCases } from "@server/composition-root";
import { apiHandler } from "@server/http/apiHandler";
import { parseBody } from "@server/http/validation";
import { assertBodySize } from "nitro/h3";
import { z } from "zod";

const schema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().min(1).max(20_000),
      })
    )
    .min(1)
    .max(50),
  context: z.unknown().optional(),
});

export default apiHandler("ai", async (event) => {
  assertBodySize(event, 512 * 1024);
  const body = await parseBody(event, schema);
  return useCases.ai.chat.execute(body.messages, body.context);
});
