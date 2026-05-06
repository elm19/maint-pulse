import { getChatbotContext } from "@/lib/chatbot-context"

type IncomingMessage = {
  role: "user" | "assistant"
  content: string
}

const GEMINI_MODEL = "gemini-3-flash-preview"

export async function POST(request: Request) {
  const apiKey = process.env.GEMINI_API_KEY

  if (!apiKey) {
    return Response.json({ error: "GEMINI_API_KEY is not configured on the server." }, { status: 500 })
  }

  try {
    const body = (await request.json()) as {
      message?: string
      pathname?: string
      pageEvent?: string
      history?: IncomingMessage[]
    }

    const message = body.message?.trim()

    if (!message) {
      return Response.json({ error: "Please send a question." }, { status: 400 })
    }

    const pathname = body.pathname ?? "/"
    const pageEvent = body.pageEvent ?? `event:on page:${pathname}`
    const pageContext = await getChatbotContext(pathname)
    const history = Array.isArray(body.history) ? body.history.slice(-8) : []

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: {
            parts: [
              {
                text: [
                  "You are the Pulse Maint website assistant.",
                  "Answer questions using the supplied page context and site data.",
                  "When the user is on a machine page, prioritize that machine's data.",
                  "Treat the page event as the current location signal for the conversation.",
                  "If the user asks what a KPI means, how it is calculated, or what inputs are needed, mention the KPI help guide and include the relevant internal help path when available.",
                  "Be concise, practical, and clear. If the context does not contain the answer, say what is missing.",
                ].join(" "),
              },
            ],
          },
          contents: [
            {
              role: "user",
              parts: [
                {
                  text: `${pageEvent}\nCurrent path: ${pathname}\n\nPage context:\n${pageContext}`,
                },
              ],
            },
            ...history.map((item) => ({
              role: item.role === "assistant" ? "model" : "user",
              parts: [{ text: item.content }],
            })),
            {
              role: "user",
              parts: [{ text: message }],
            },
          ],
        }),
      }
    )

    const data = await response.json()

    if (!response.ok) {
      return Response.json(
        { error: data?.error?.message ?? "Gemini could not answer right now." },
        { status: response.status }
      )
    }

    const answer = data?.candidates?.[0]?.content?.parts
      ?.map((part: { text?: string }) => part.text)
      .filter(Boolean)
      .join("\n")
      .trim()

    return Response.json({ answer: answer || "I could not generate an answer from the available context." })
  } catch {
    return Response.json({ error: "The assistant request could not be processed." }, { status: 500 })
  }
}
