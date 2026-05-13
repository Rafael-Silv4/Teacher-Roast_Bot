import "dotenv/config"

import axios from "axios"

import { Telegraf } from "telegraf"

import { prisma } from "./database/prisma.js"

import { CorrectionAI } from "./ai/correction.js"

import { ExerciseAI } from "./ai/exercise.js"

import { SpeechAI } from "./ai/speech.js"

import { SpeakingAI } from "./ai/speaking-analysis.js"

import { getLevel } from "./utils/level.js"

import { startReminderJob } from "./jobs/reminder.js"

import { ChatAI } from "./ai/chat.js"

import { generatePronunciation }
    from "./utils/pronunciation.js"

import {
    isSameDay,
    isYesterday
} from "./utils/streak.js"

const bot = new Telegraf(process.env.BOT_TOKEN!)

function getMostCommonError(
    errors: (string | null)[]
): string {
    const filteredErrors =
        errors.filter(Boolean) as string[]

    if (filteredErrors.length === 0) {
        return "grammar"
    }

    return filteredErrors.sort(
        (a, b) =>
            filteredErrors.filter(
                (v) => v === a
            ).length -
            filteredErrors.filter(
                (v) => v === b
            ).length
    )[filteredErrors.length - 1]
}

bot.start(async (ctx) => {
    try {
        const telegramUser = ctx.from

        if (!telegramUser) return

        const exists =
            await prisma.user.findUnique({
                where: {
                    telegramId:
                        telegramUser.id.toString()
                }
            })

        if (!exists) {
            await prisma.user.create({
                data: {
                    telegramId:
                        telegramUser.id.toString(),

                    name:
                        telegramUser.first_name,

                    username:
                        telegramUser.username
                }
            })
        }

        await ctx.reply(`
🇺🇸 Welcome to Teacher Roast

💀 Seu professor de inglês favorito.

🔥 Envie qualquer frase em inglês.
🎧 Você também pode enviar áudio.
📚 Use /exercise para praticar.
👤 Use /profile para ver seu progresso.
🧠 Use /weakness para ver suas fraquezas.

🎯 Modos:
/mode beginner
/mode intermediate
/mode advanced
`)
    } catch (error) {
        console.log(error)

        await ctx.reply(
            "💀 Teacher Roast tropeçou no /start."
        )
    }
})

bot.command("mode", async (ctx) => {
    try {
        const telegramUser = ctx.from

        if (!telegramUser) return

        const text =
            ctx.message.text.split(" ")

        const selectedMode =
            text[1]?.toLowerCase()

        const allowedModes = [
            "beginner",
            "intermediate",
            "advanced"
        ]

        if (
            !selectedMode ||
            !allowedModes.includes(selectedMode)
        ) {
            await ctx.reply(`
📚 Escolha um modo válido:

/mode beginner
/mode intermediate
/mode advanced

🇧🇷 beginner → mais português
🇺🇸 intermediate → equilibrado
🔥 advanced → quase tudo em inglês
`)

            return
        }

        const user =
            await prisma.user.findUnique({
                where: {
                    telegramId:
                        telegramUser.id.toString()
                }
            })

        if (!user) {
            await ctx.reply(
                "💀 Use /start primeiro."
            )

            return
        }

        await prisma.user.update({
            where: {
                id: user.id
            },

            data: {
                englishLevel:
                    selectedMode
            }
        })

        const messages = {
            beginner: `
🇧🇷 Beginner mode ativado.

Agora vou:
- Explicar mais em português
- Corrigir de forma simples
- Ensinar vocabulário básico
- Conversar devagar
`,

            intermediate: `
🇺🇸 Intermediate mode ativado.

Agora vou:
- Misturar inglês e português
- Conversar mais naturalmente
- Explicar erros específicos
`,

            advanced: `
🔥 Advanced mode ativado.

Agora vou:
- Falar quase tudo em inglês
- Corrigir detalhes avançados
- Simular conversas reais
`
        }

        await ctx.reply(
            messages[
            selectedMode as keyof typeof messages
            ]
        )

    } catch (error) {
        console.log(error)

        await ctx.reply(
            "💀 Teacher Roast tropeçou ao trocar o modo."
        )
    }
})

bot.command("profile", async (ctx) => {
    try {
        const telegramUser = ctx.from

        if (!telegramUser) return

        const user =
            await prisma.user.findUnique({
                where: {
                    telegramId:
                        telegramUser.id.toString()
                },

                include: {
                    messages: true,
                    memories: true
                }
            })

        if (!user) {
            await ctx.reply(
                "💀 Você precisa usar /start primeiro."
            )

            return
        }

        const level = getLevel(user.xp)

        const errors =
            user.messages.map(
                (message) =>
                    message.errorType
            )

        const mostCommonError =
            getMostCommonError(errors)

        const topWeakness =
            user.memories.sort(
                (a, b) =>
                    b.count - a.count
            )[0]

        await ctx.reply(`
👤 Perfil de ${user.name}

🏆 Nível: ${level}

🔥 XP Total: ${user.xp}

🔥 Streak:
${user.streak} dias

📝 Mensagens analisadas:
${user.totalMessages}

📚 Erro mais comum:
${mostCommonError}

🧠 Fraqueza principal:
${topWeakness
                ? `${topWeakness.weakness} (${topWeakness.count} erros)`
                : "none"}

🇺🇸 Fluência estimada:
${Math.min(
                    100,
                    Math.floor(user.xp / 30)
                )}%

🎯 Modo atual:
${user.englishLevel}

💀 Continue estudando.
`)
    } catch (error) {
        console.log(error)

        await ctx.reply(
            "💀 Teacher Roast tropeçou no perfil."
        )
    }
})

bot.on("voice", async (ctx) => {
    try {
        const telegramUser = ctx.from

        if (!telegramUser) return

        const user =
            await prisma.user.findUnique({
                where: {
                    telegramId:
                        telegramUser.id.toString()
                }
            })


        if (!user) {
            await ctx.reply(
                "💀 Use /start primeiro."
            )

            return
        }

        const voice =
            ctx.message.voice

        const file =
            await ctx.telegram.getFile(
                voice.file_id
            )

        const fileUrl = `https://api.telegram.org/file/bot${process.env.BOT_TOKEN}/${file.file_path}`

        const response =
            await axios.get(fileUrl, {
                responseType:
                    "arraybuffer"
            })

        const audioBuffer =
            Buffer.from(response.data)

        await ctx.reply(
            "🎧 O Teacher Roast está ouvindo..."
        )

        const transcription =
            await SpeechAI.transcribe(
                audioBuffer
            )

        if (transcription.trim() === "") {
            await ctx.reply(`
💀 Não consegui entender o áudio.
`)
            return
        }

        // =========================
        // CORREÇÃO DA FRASE
        // =========================

        const correction =
            await CorrectionAI.correct(
                transcription,
                user.englishLevel || "beginner"
            )

        const pronunciation =
            generatePronunciation(
                correction.corrected
            )

        const normalizedOriginal =
            transcription
                .toLowerCase()
                .replace(/[^\w\s]/gi, "")
                .trim()

        const normalizedCorrected =
            correction.corrected
                .toLowerCase()
                .replace(/[^\w\s]/gi, "")
                .trim()

        const isCorrect =
            normalizedOriginal ===
            normalizedCorrected

        // =========================
        // SE A FRASE ESTIVER ERRADA
        // =========================

        if (!isCorrect) {

            await prisma.user.update({
                where: {
                    id: user.id
                },

                data: {
                    currentSpeakingPhrase:
                        correction.corrected
                }
            })

            await ctx.reply(`
🎧 Acho que ouvi:
"${transcription}"

✏️ O mais natural seria:
"${correction.corrected}"

🗣 Como pronunciar:
"${pronunciation}"

💡 ${correction.explanation}

🎤 Agora tenta repetir essa frase novamente.

🤖 Teacher Roast:
Quase 😄
Repete mais uma vez devagar.
`)

            return
        }

        // =========================
        // SE O USUÁRIO ACERTOU
        // =========================

        if (
            user.currentSpeakingPhrase
        ) {

            const expected =
                user.currentSpeakingPhrase
                    .toLowerCase()
                    .replace(/[^\w\s]/gi, "")
                    .trim()

            const received =
                transcription
                    .toLowerCase()
                    .replace(/[^\w\s]/gi, "")
                    .trim()

            if (expected === received) {

                await prisma.user.update({
                    where: {
                        id: user.id
                    },

                    data: {
                        currentSpeakingPhrase:
                            null,

                        xp: {
                            increment: 40
                        }
                    }
                })

                const followUpQuestions = [
                    "Why are you angry today?",
                    "What happened?",
                    "Are you okay?",
                    "Who made you angry?",
                    "Do you like pizza?",
                    "What do you do every day?",
                    "Tell me more about yourself."
                ]

                const randomQuestion =
                    followUpQuestions[
                    Math.floor(
                        Math.random() *
                        followUpQuestions.length
                    )
                    ]

                await ctx.reply(`
🔥 Agora sim!!

Sua pronúncia ficou muito melhor 😄

🎁 +40 XP

🤖 Teacher Roast:
Nice!!

${randomQuestion}
`)

                return
            }
        }

        // =========================
        // SE JÁ ESTIVER CERTO
        // =========================

        const speaking =
            await SpeakingAI.analyze(
                transcription
            )

        const followUpQuestions = [
            "Tell me more.",
            "What do you like to do?",
            "How was your day?",
            "What are your hobbies?",
            "Do you study English every day?",
            "What movies do you like?"
        ]

        const randomQuestion =
            followUpQuestions[
            Math.floor(
                Math.random() *
                followUpQuestions.length
            )
            ]

        await prisma.user.update({
            where: {
                id: user.id
            },

            data: {
                xp: {
                    increment: 20
                },

                totalMessages: {
                    increment: 1
                }
            }
        })

        await ctx.reply(`
🎧 Entendi:
"${transcription}"

🔊 Forma de pronunciar:
"${pronunciation}"

🗣 Pronúncia:
${speaking.pronunciation}/100

💡 ${speaking.explanation}

🎁 +20 XP

🤖 Teacher Roast:
Good job 😄

${randomQuestion}
`)

    } catch (error) {
        console.log(error)

        await ctx.reply(`
💀 Teacher Roast tropeçou no speaking.
`)
    }
})



bot.on("text", async (ctx) => {
    try {
        const telegramUser = ctx.from

        if (!telegramUser) return

        const text =
            ctx.message.text.trim()

        if (text.startsWith("/")) return

        const user =
            await prisma.user.findUnique({
                where: {
                    telegramId:
                        telegramUser.id.toString()
                }
            })

        if (!user) {
            await ctx.reply(
                "💀 Use /start primeiro."
            )

            return
        }

        const casualMessages = [
            "hi",
            "hello",
            "hey",
            "how are you",
            "good morning",
            "good night",
            "what's up"
        ]

        const isCasual =
            casualMessages.some((msg) =>
                text.toLowerCase().includes(msg)
            ) || text.split(" ").length <= 4

        if (isCasual) {
            const chat =
                await ChatAI.reply(text)

            await ctx.reply(`
🤖 Teacher Roast:
${chat.reply}
`)

            return
        }

        let bonusXP = 0

        const today = new Date()

        if (!user.lastStudyDate) {
            await prisma.user.update({
                where: {
                    id: user.id
                },

                data: {
                    streak: 1,
                    lastStudyDate: today
                }
            })

            bonusXP = 100
        } else {
            const lastStudy =
                new Date(user.lastStudyDate)

            if (
                isYesterday(lastStudy)
            ) {
                await prisma.user.update({
                    where: {
                        id: user.id
                    },

                    data: {
                        streak: {
                            increment: 1
                        },

                        lastStudyDate:
                            today
                    }
                })

                bonusXP = 100
            }
        }

        const correction =
            await CorrectionAI.correct(
                text,
                user.englishLevel || "beginner"
            )

        await prisma.message.create({
            data: {
                userId: user.id,

                content: text,

                corrected:
                    correction.corrected,

                explanation:
                    correction.explanation,

                errorType:
                    correction.errorType,

                score:
                    correction.score
            }
        })

        const chat =
            await ChatAI.reply(
                text,
                correction.corrected
            )

        const existingMemory =
            await prisma.userMemory.findFirst({
                where: {
                    userId: user.id,

                    weakness:
                        correction.errorType
                }
            })

        if (existingMemory) {
            await prisma.userMemory.update({
                where: {
                    id: existingMemory.id
                },

                data: {
                    count: {
                        increment: 1
                    }
                }
            })
        } else {
            await prisma.userMemory.create({
                data: {
                    userId: user.id,

                    weakness:
                        correction.errorType
                }
            })
        }

        await prisma.user.update({
            where: {
                id: user.id
            },

            data: {
                xp: {
                    increment:
                        correction.score +
                        bonusXP
                },

                totalMessages: {
                    increment: 1
                }
            }
        })

        await ctx.reply(`
${correction.corrected !== text
                ? `✏️ ${correction.corrected}\n`
                : ""}

💡 ${correction.explanation}

🤖 Teacher Roast:
${chat.reply}

${bonusXP > 0
                ? `🎁 Daily Bonus: +${bonusXP} XP`
                : ""}
`)
    } catch (error) {
        console.log(error)

        await ctx.reply(
            "💀 Teacher Roast tropeçou no inglês."
        )
    }
})

startReminderJob(bot)

bot.launch()

process.once("SIGINT", () =>
    bot.stop("SIGINT")
)

process.once("SIGTERM", () =>
    bot.stop("SIGTERM")
)

console.log(
    "🤖 Teacher Roast running..."
)