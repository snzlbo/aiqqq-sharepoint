import { getPersonaById } from '../database/persona.ts'
import {
    createChatLog,
    getChatLogsByConversationId,
} from '../database/chatlog.ts'
import { getExpertMode } from '../database/expert.ts'
import { OPENAI_API_KEY } from 'astro:env/client'

export const answer = async (
    language: 'en' | 'ja',
    conversationId: string,
    question: string,
    personaId: number,
    images: Blob[]
): Promise<AsyncGenerator<string, void, unknown>> => {
    const persona = await getPersonaById(personaId)
    const expertData = await getExpertMode()

    let prompt =
        persona?.chat_prompt +
        `\n\n「指定名前」：\n${persona?.name}\n\n「指定情報」：\n${persona?.other_description}\n\n「与えられた情報」:\n${persona?.profile_description}`

    if (!persona?.chat_prompt) {
        prompt =
            expertData?.chat_prompt +
            `\n\n「指定名前」：\n${persona?.name}\n\n「指定情報」：\n${persona?.other_description}\n\n「与えられた情報」:\n${persona?.profile_description}`
    }

    const systemPrompt =
        language === 'en'
            ? 'IMPORTANT: 英語でのみ回答してください。' + prompt
            : 'IMPORTANT: 日本語でのみ回答してください。' + prompt

    const chatHistory = await getChatLogsByConversationId(conversationId)
    let messages = []
    let userChat = { role: 'user', content: question } as {
        role: string
        content: string | {}[]
    }
    let userLog = question
    const imageTag = ' [IMAGE]'.repeat(images.length)
    userLog += imageTag

    const chatModel = expertData?.chat_model ?? 'gpt-4o'

    if (images.length > 0) {
        const user_content = [{ type: 'text', text: question } as {}]
        images.map(async (image) => {
            const base64String = await blobToBase64(image)
            user_content.push({
                type: 'image_url',
                image_url: {
                    url: base64String,
                },
            })
        })
        userChat = {
            role: 'user',
            content: user_content,
        }
    }

    messages = [
        { role: 'system', content: systemPrompt },
        ...(chatHistory ?? []).map(({ role, content }) => ({ role, content })),
        { ...userChat },
    ]
    await createChatLog({
        persona_id: personaId,
        conversation_id: conversationId,
        content: userLog,
        prompt: systemPrompt,
        role: 'user',
        model: chatModel,
    })

    const apiKey = OPENAI_API_KEY

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
            model: chatModel,
            messages: messages,
            stream: true, // Enable streaming
        }),
    })

    if (!response.ok) {
        const errorText = await response.text()
        console.error('OpenAI API Error Response:', errorText)
        throw new Error(
            `OpenAI API Error: ${response.status} ${response.statusText}`
        )
    }

    const reader = response.body?.getReader()
    const decoder = new TextDecoder('utf-8')

    async function* streamResponse() {
        if (!reader) return

        let buffer = ''

        while (true) {
            const { done, value } = await reader.read()
            if (done) break

            // Decode the chunk and add it to our buffer
            buffer += decoder.decode(value, { stream: true })

            // Process the buffer line by line
            const lines = buffer.split('\n')
            buffer = lines.pop() || '' // Keep the last incomplete line in the buffer

            for (const line of lines) {
                // Skip empty lines or [DONE] messages
                if (!line.trim() || line === 'data: [DONE]') continue

                // Lines starting with "data: " contain the actual content
                if (line.startsWith('data: ')) {
                    try {
                        const jsonData = JSON.parse(line.slice(6)) // Remove "data: " prefix

                        // Extract the content delta from the response
                        const contentDelta =
                            jsonData.choices?.[0]?.delta?.content
                        if (contentDelta) {
                            yield contentDelta
                        }
                    } catch (e) {
                        console.error('Error parsing JSON from stream:', e)
                    }
                }
            }
        }

        // Process any remaining data in the buffer
        if (buffer.trim() && buffer.startsWith('data: ')) {
            try {
                const jsonData = JSON.parse(buffer.slice(6))
                const contentDelta = jsonData.choices?.[0]?.delta?.content
                if (contentDelta) {
                    yield contentDelta
                }
            } catch (e) {
                console.error('Error parsing JSON from stream:', e)
            }
        }
    }

    return streamResponse()
}

export const jsonAnswer = async (prompt: string) => {
    const apiKey = OPENAI_API_KEY
    const messages = [
        {
            role: 'system',
            content: prompt,
        },
    ]
    const expertData = await getExpertMode()

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
            model: expertData?.chat_model ?? 'gpt-4o',
            messages: messages,
        }),
    })
    const jsonResponse = (await response.json()) as {
        choices: { message: { content: string } }[]
    }
    return jsonResponse.choices[0].message.content
}

function blobToBase64(blob: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onerror = reject
        reader.onloadend = () => {
            resolve(reader.result as string)
        }
        reader.readAsDataURL(blob)
    })
}
