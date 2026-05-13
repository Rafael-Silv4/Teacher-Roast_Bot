import Groq from "groq-sdk"

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
})

export type ExerciseResponse = {
    question: string
    options: string[]
    answer: string
}

export class ExerciseAI {
    static async generate(
        errorType: string,
        level: string
    ): Promise<ExerciseResponse> {
        try {
            const prompt = `
You are Teacher Roast.

A funny English teacher for Brazilian students.

Create a multiple choice English exercise.

STRICT RULES:
- Focus on the student's error type
- Adapt to the student's level
- Create ONLY 1 question
- Generate EXACTLY 3 options
- ONLY ONE correct answer
- The correct answer MUST exist inside options
- Keep exercises short
- Return ONLY valid JSON

Student level:
${level}

Student mistake:
${errorType}

JSON format:
{
  "question": "",
  "options": ["", "", ""],
  "answer": ""
}

IMPORTANT:
The answer MUST be one of the options.
`

            const completion =
                await groq.chat.completions.create({
                    model: "llama-3.3-70b-versatile",

                    temperature: 0.5,

                    response_format: {
                        type: "json_object"
                    },

                    messages: [
                        {
                            role: "system",
                            content:
                                "Return only valid JSON."
                        },

                        {
                            role: "user",
                            content: prompt
                        }
                    ]
                })

            const response =
                completion.choices[0]?.message?.content || "{}"

            const parsed =
                JSON.parse(response)

            const question =
                parsed.question ||
                "Complete: I ____ happy."

            let options =
                Array.isArray(parsed.options)
                    ? parsed.options
                    : ["is", "am", "are"]

            let answer =
                parsed.answer || "am"

            options =
                options.map((option: string) =>
                    option.toLowerCase().trim()
                )

            answer =
                answer.toLowerCase().trim()

            // GARANTE que resposta exista
            if (!options.includes(answer)) {
                answer = options[0]
            }

            return {
                question,
                options,
                answer
            }

        } catch (error) {
            console.log(error)

            return {
                question:
                    "Complete: I ____ happy.",

                options: [
                    "is",
                    "am",
                    "are"
                ],

                answer: "am"
            }
        }
    }
}