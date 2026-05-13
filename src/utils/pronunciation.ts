export function generatePronunciation(
    text: string
): string {

    return text

        .toLowerCase()

        .replace(/my/g, "mai")

        .replace(/hi/g, "rai")

        .replace(/i'm/g, "aim")

        .replace(/is/g, "iz")

        .replace(/are/g, "ar")

        .replace(/angry/g, "êngri")

        .replace(/hobby/g, "róbbi")

        .replace(/programming/g, "progréming")

        .replace(/baking/g, "bêiking")

        .replace(/cookies/g, "cúkis")

        .replace(/thanks/g, "thénks")

        .replace(/pizza/g, "pítsa")

        .replace(/prefer/g, "prifér")

        .replace(/eating/g, "írin")

        .replace(/didn't/g, "dídant")

        .replace(/good/g, "gud")

        .replace(/morning/g, "mórning")

        .replace(/night/g, "nait")

        .replace(/how are you/g, "rau ar iu")
}