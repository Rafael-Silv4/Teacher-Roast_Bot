import Groq from "groq-sdk"

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
})

export type CorrectionResponse = {
    corrected: string
    explanation: string
    roast: string
    errorType: string
    score: number
    pronunciation: string
}

export class CorrectionAI {
    static async correct(
        text: string,
        level: string
    ): Promise<CorrectionResponse> {
        try {

            let levelInstructions = ""

            if (level === "beginner") {
                levelInstructions = `
- Explain slowly in Brazilian Portuguese
- Give simple examples
- Teach basic vocabulary
- Be patient with beginner mistakes
`
            }

            if (level === "intermediate") {
                levelInstructions = `
- Mix English and Portuguese
- Focus on natural conversation
- Correct grammar naturally
`
            }

            if (level === "advanced") {
                levelInstructions = `
- Speak mostly in English
- Focus on fluency and native phrasing
- Correct subtle mistakes
- Avoid too much Portuguese
`
            }

            const prompt = `
You are Teacher Roast.

A funny, friendly and natural English teacher for Brazilian students.

${levelInstructions}

Your goal is to help students communicate naturally in English like real people.

RULES:
- Correct the sentence naturally
- Keep the original meaning
- Use casual and human English
- Avoid robotic or overly formal corrections
- If the sentence is understandable, make only minimal corrections
- Explain mistakes in SIMPLE Brazilian Portuguese
- Explain EXACTLY what was wrong
- If needed, explain the grammar logic simply
- Give memory tips for beginners
- Be supportive and natural
- Make short explanations
- Avoid long paragraphs
- Make the student feel like a real teacher is helping
- Keep the conversation flowing naturally
- NEVER be offensive
- Return ONLY valid JSON
- For casual messages, avoid overcorrecting
- If the student writes in Portuguese, teach how to say it naturally in English
- If the mistake is small, explain gently
- Prioritize teaching over judging

IMPORTANT:
You MUST also generate a Brazilian pronunciation guide.

Examples:
"How are you?" → "Ráu ar iú"
"I'm angry" → "Áim éngri"
"My hobby is programming" → "Mai róbi iz progréming"

The pronunciation must:
- Help Brazilians pronounce naturally
- Use simple phonetics
- Be short
- Sound human
- Avoid IPA symbols

Possible errorType:
- grammar
- verb
- past
- vocabulary
- pronunciation
- article
- preposition
- spelling

JSON format:
{
  "corrected": "",
  "pronunciation": "",
  "explanation": "",
  "roast": "",
  "errorType": "",
  "score": 0
}

Student sentence:
"${text}"
`

            const completion =
                await groq.chat.completions.create({
                    model:
                        "llama-3.3-70b-versatile",

                    temperature: 1,

                    response_format: {
                        type: "json_object"
                    },

                    messages: [
                        {
                            role: "system",
                            content:
                                "You are Teacher Roast. Always return valid JSON only."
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
                corrected:
                    parsed.corrected || text,

                pronunciation:
                    parsed.pronunciation ||
                    "Pronúncia indisponível.",

                explanation:
                    parsed.explanation ||
                    "Sem explicação.",

                roast:
                    parsed.roast ||
                    "💀 Sem roast hoje.",

                errorType:
                    parsed.errorType ||
                    "grammar",

                score:
                    typeof parsed.score ===
                        "number"
                        ? parsed.score
                        : 0
            }

        } catch (error) {

            console.log(error)

            return {
                corrected: text,

                pronunciation:
                    "Pronúncia indisponível.",

                explanation:
                    "💀 A IA entrou em crise existencial.",

                roast:
                    "💀 O Teacher Roast esqueceu o inglês por 2 segundos.",

                errorType: "grammar",

                score: 0
            }
        }
    }
}