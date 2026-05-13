import Groq from "groq-sdk"

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
})

export type SpeakingAnalysis = {
    pronunciation: number
    fluency: number
    naturality: number
    explanation: string
    roast: string
}

export class SpeakingAI {
    static async analyze(
        text: string
    ): Promise<SpeakingAnalysis> {
        try {
            const prompt = `
You are Teacher Roast.

You are analyzing ENGLISH SPEAKING from a Brazilian student.

IMPORTANT:
- Focus on pronunciation
- Focus on clarity
- Focus on accent
- Focus on natural speaking
- DO NOT analyze like writing correction
- DO NOT overly praise bad pronunciation
- If transcription seems wrong, explain what probably happened
- Be realistic but encouraging
- Be beginner friendly
- Explain in Brazilian Portuguese
- Keep explanations SHORT and NATURAL
- Sound like a real teacher
- NEVER be robotic

Return ONLY valid JSON.

JSON format:
{
  "pronunciation": 0,
  "fluency": 0,
  "naturality": 0,
  "explanation": "",
  "roast": ""
}

Student speech:
"${text}"
`

            const completion =
                await groq.chat.completions.create({
                    model:
                        "llama-3.3-70b-versatile",

                    temperature: 0.7,

                    response_format: {
                        type: "json_object"
                    },

                    messages: [
                        {
                            role: "system",
                            content:
                                "Return only JSON."
                        },

                        {
                            role: "user",
                            content: prompt
                        }
                    ]
                })

            const response =
                completion.choices[0]
                    ?.message?.content || "{}"

            const parsed =
                JSON.parse(response)

            return {
                pronunciation:
                    parsed.pronunciation || 0,

                fluency:
                    parsed.fluency || 0,

                naturality:
                    parsed.naturality || 0,

                explanation:
                    parsed.explanation ||
                    "Sem explicação.",

                roast:
                    parsed.roast ||
                    "💀 O inglês entrou em choque."
            }
        } catch (error) {
            console.log(error)

            return {
                pronunciation: 0,

                fluency: 0,

                naturality: 0,

                explanation:
                    "💀 A IA tropeçou no speaking.",

                roast:
                    "💀 O microfone perdeu a fé."
            }
        }
    }
}