import { OPENAI_API_KEY, GEMINI_API_KEY } from 'astro:env/client'
import {
    GoogleGenAI,
    PersonGeneration,
    createUserContent,
    createPartFromUri,
} from '@google/genai'

export async function image2Text(imageSrc: string | Blob, prompt: string) {
    const apiKey = GEMINI_API_KEY
    const ai = new GoogleGenAI({ apiKey: apiKey })
    const image = await ai.files.upload({
        file: imageSrc,
    })
    if (!image || !image.uri || !image.mimeType) {
        throw new Error('Image upload failed')
    }
    const response = await ai.models.generateContent({
        model: 'gemini-2.0-flash',
        contents: [
            createUserContent([
                prompt,
                createPartFromUri(image.uri, image.mimeType),
            ]),
        ],
    })
    return response.text
}

export async function generateImage(
    prompt: string,
    model: 'dall-e-3' | 'imagen-3.0-generate-002' | string,
    signal?: AbortSignal
): Promise<Blob> {
    let base64Image: string

    // Use the appropriate model based on the input
    if (model === 'imagen-3.0-generate-002') {
        base64Image = await imagen3(prompt, model, signal)
    } else {
        base64Image = await dalle3(prompt, model, signal)
    }

    const byteChars = atob(base64Image)
    const byteArray = new Uint8Array(byteChars.length)

    for (let i = 0; i < byteChars.length; i++) {
        byteArray[i] = byteChars.charCodeAt(i)
    }

    const originalBlob = new Blob([byteArray], { type: 'image/png' })

    const resizedBlob = await resizeImage(originalBlob, 256, 256)

    return resizedBlob
}

async function dalle3(
    prompt: string,
    model: 'dall-e-3' | string,
    signal?: AbortSignal,
    imageSize: string = '1024x1024'
) {
    const apiKey = OPENAI_API_KEY

    const response = await fetch(
        'https://api.openai.com/v1/images/generations',
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${apiKey}`,
            },
            body: JSON.stringify({
                model: model,
                prompt: prompt,
                size: imageSize,
                n: 1,
                response_format: 'b64_json',
            }),
            signal,
        }
    )

    if (!response.ok) throw new Error(response.statusText)
    const result = await response.json()
    return result.data[0].b64_json
}

// async function imagen3(prompt: string, model: 'dall-e-3' | string, signal?: AbortSignal) {
//     const apiKey = GEMINI_API_KEY
//     const ai = new GoogleGenAI({ apiKey: apiKey })

//     const response = await ai.models.generateImages({
//         model: model,
//         prompt: prompt,
//         config: {
//             numberOfImages: 1,
//             personGeneration: PersonGeneration.ALLOW_ALL,
//             aspectRatio: '1:1',
//         },
//     })
//     if (response.generatedImages && response.generatedImages.length > 0) {
//         return response.generatedImages[0]?.image?.imageBytes ?? ''
//     }
//     throw new Error('No image was generated!')
// }

async function imagen3(
    prompt: string,
    model: 'imagen-3.0-generate-002' | string,
    signal?: AbortSignal
) {
    const apiKey = GEMINI_API_KEY
    const ai = new GoogleGenAI({ apiKey: apiKey })

    const imageGenerationPromise = ai.models.generateImages({
        model: model,
        prompt: prompt,
        config: {
            numberOfImages: 1,
            personGeneration: PersonGeneration.ALLOW_ADULT,
            aspectRatio: '1:1',
        },
    })

    if (signal) {
        return await Promise.race([
            imageGenerationPromise,
            new Promise<string>((_, reject) => {
                signal.addEventListener('abort', () => {
                    reject(new DOMException('Request aborted', 'AbortError'))
                })
            }),
        ]).then((response: any) => {
            if (
                response.generatedImages &&
                response.generatedImages.length > 0
            ) {
                return response.generatedImages[0]?.image?.imageBytes ?? ''
            }
            throw new Error('No image was generated!')
        })
    } else {
        const response = await imageGenerationPromise
        if (response.generatedImages && response.generatedImages.length > 0) {
            return response.generatedImages[0]?.image?.imageBytes ?? ''
        }
        throw new Error('No image was generated!')
    }
}

async function resizeImage(
    blob: Blob,
    width: number,
    height: number
): Promise<Blob> {
    const img = new Image()
    const url = URL.createObjectURL(blob)
    img.src = url

    await new Promise((resolve, reject) => {
        img.onload = resolve
        img.onerror = reject
    })

    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height

    const ctx = canvas.getContext('2d')

    if (!ctx) {
        URL.revokeObjectURL(url)
        throw new Error('Could not get canvas context')
    }

    ctx.drawImage(img, 0, 0, width, height)

    const resizedBlob: Blob = await new Promise((resolve, reject) => {
        canvas.toBlob((b) => {
            if (b) resolve(b)
            else reject(new Error('Canvas toBlob failed'))
        }, 'image/png')
    })

    URL.revokeObjectURL(url) // Clean up memory
    return resizedBlob
}
