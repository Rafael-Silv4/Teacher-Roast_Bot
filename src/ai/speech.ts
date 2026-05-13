import Groq from "groq-sdk"

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
})

export class SpeechAI {
    static async transcribe(
        audio: Buffer
    ): Promise<string> {
        try {
            const transcription =
                await groq.audio.transcriptions.create({
                    file: new File(
                        [new Uint8Array(audio)],
                        "audio.ogg"
                    ),

                    model:
                        "whisper-large-v3"
                })

            return transcription.text
        } catch (error) {
            console.log(error)

            return ""
        }
    }
}