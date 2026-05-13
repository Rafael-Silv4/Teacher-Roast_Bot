import cron from "node-cron"

import { Telegraf } from "telegraf"

import { prisma } from "../database/prisma.js"

import { ExerciseAI } from "../ai/exercise.js"

import { getLevel } from "../utils/level.js"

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

export function startReminderJob(
    bot: Telegraf
) {
    cron.schedule("0 9 * * *", async () => {
        console.log(
            "⏰ Running Teacher Roast reminders..."
        )

        const users =
            await prisma.user.findMany({
                include: {
                    messages: true
                }
            })

        for (const user of users) {
            try {
                const level =
                    getLevel(user.xp)

                const errors =
                    user.messages.map(
                        (message) =>
                            message.errorType
                    )

                const mostCommonError =
                    getMostCommonError(
                        errors
                    )

                const exercise =
                    await ExerciseAI.generate(
                        mostCommonError,
                        level
                    )

                await prisma.user.update({
                    where: {
                        id: user.id
                    },

                    data: {
                        currentExerciseAnswer:
                            exercise.answer
                                .toLowerCase()
                                .trim()
                    }
                })

                await bot.telegram.sendMessage(
                    Number(user.telegramId),

                    `
⏰ Teacher Roast Reminder

📚 Exercício do dia:

${exercise.question}

A) ${exercise.options[0]}
B) ${exercise.options[1]}
C) ${exercise.options[2]}

🔥 Continue sua streak.

💀 O verbo está observando você.
`
                )
            } catch (error) {
                console.log(
                    `Erro ao enviar reminder para ${user.telegramId}`
                )

                console.log(error)
            }
        }
    })
}