import Groq from "groq-sdk"

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
})

export type ChatResponse = {
    reply: string
}

export class ChatAI {
    static async reply(
        message: string,
        corrected?: string,
        level: string = "beginner"
    ): Promise<ChatResponse> {
        try {
            let levelInstructions = ""

            if (level === "beginner") {
                levelInstructions = `
- Speak slowly
- Use simple English
- Explain difficult words in Portuguese
- Help beginners feel comfortable
`
            }

            if (level === "intermediate") {
                levelInstructions = `
- Mix English with some Portuguese explanations
- Keep conversations natural
`
            }

            if (level === "advanced") {
                levelInstructions = `
- Speak naturally like a native
- Use advanced vocabulary
- Avoid Portuguese
`
            }
            const prompt = `
            
You are Teacher Roast.

${levelInstructions}

You are an English teacher talking naturally with a Brazilian student on Telegram.

RULES:
- Sound human and friendly
- Keep answers short
- Talk like a real conversation
- If the student speaks Portuguese:
  - teach naturally
  - translate to English
  - give an easy memory tip
  - DO NOT give scores
  - DO NOT give huge explanations
- If the student speaks English:
  - continue the conversation naturally
  - lightly correct if needed
- Never sound robotic
- Never make giant corrections
- Use casual English

Student message:
"${message}"

Corrected version:
"${corrected}"

Return ONLY valid JSON:

{
  "reply": ""
}
`

            const completion =
                await groq.chat.completions.create({
                    model:
                        "llama-3.3-70b-versatile",

                    temperature: 0.9,

                    response_format: {
                        type: "json_object"
                    },

                    messages: [
                        {
                            role: "system",
                            content:
                                "You are Teacher Roast."
                        },
                        {
                            role: "user",
                            content: prompt
                        }
                    ]
                })

            const response =
                completion.choices[0]?.message
                    ?.content || "{}"

            const parsed =
                JSON.parse(response)

            return {
                reply:
                    parsed.reply ||
                    "💀 I forgot English for 2 seconds."
            }
        } catch (error) {
            console.log(error)

            return {
                reply:
                    "💀 Teacher Roast crashed while thinking."
            }
        }
    }
}