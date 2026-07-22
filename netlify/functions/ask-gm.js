// ============================================================
// 미스터리 타임 — AI 게임마스터 서버리스 함수
// ============================================================
// Anthropic API 키는 여기(서버)에서만 사용되고 브라우저에는 절대 노출되지
// 않습니다. Netlify 사이트의 Environment variables에 ANTHROPIC_API_KEY를
// 등록해야 이 함수가 동작합니다. (Site settings → Environment variables)

const { buildGmSystemPrompt } = require("../../case-data.js");

const MODEL = "claude-haiku-4-5-20251001";

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: JSON.stringify({ error: "Method Not Allowed" }) };
  }

  let question;
  try {
    ({ question } = JSON.parse(event.body || "{}"));
  } catch (err) {
    return { statusCode: 400, body: JSON.stringify({ error: "Invalid JSON body" }) };
  }
  if (!question || typeof question !== "string") {
    return { statusCode: 400, body: JSON.stringify({ error: "question is required" }) };
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "ANTHROPIC_API_KEY is not configured on the server" }),
    };
  }

  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 30,
        system: buildGmSystemPrompt(),
        messages: [{ role: "user", content: question }],
        output_config: {
          format: {
            type: "json_schema",
            schema: {
              type: "object",
              properties: {
                answer: {
                  type: "string",
                  enum: ["네", "아니오", "그럴 수 있습니다", "중요하지 않습니다"],
                },
              },
              required: ["answer"],
              additionalProperties: false,
            },
          },
        },
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      return {
        statusCode: 502,
        body: JSON.stringify({ error: `Anthropic API error ${res.status}: ${errText}` }),
      };
    }

    const data = await res.json();
    const textBlock = (data.content || []).find((b) => b.type === "text");
    const parsed = textBlock ? JSON.parse(textBlock.text) : null;
    if (!parsed || typeof parsed.answer !== "string") {
      return { statusCode: 502, body: JSON.stringify({ error: "Unexpected AI response shape" }) };
    }

    return {
      statusCode: 200,
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ answer: parsed.answer }),
    };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: String(err && err.message ? err.message : err) }) };
  }
};
