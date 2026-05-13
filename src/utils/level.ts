export function getLevel(xp: number) {
    if (xp < 100) return "A1"
    if (xp < 300) return "A2"
    if (xp < 700) return "B1"
    if (xp < 1500) return "B2"
    if (xp < 3000) return "C1"

    return "C2"
}