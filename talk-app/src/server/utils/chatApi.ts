import { loadOpenAIKey } from './loadKey.ts'
import { getPersonaById } from '../database/persona.ts'
import {
    createChatLog,
    getChatLogsByConversationId,
} from '../database/chatlog.ts'
import { getPromptTemplate } from '../database/prompt.ts'

export const answer = async (
    language: 'en' | 'ja',
    conversationId: string,
    question: string,
    personaId: number
): Promise<AsyncGenerator<string, void, unknown>> => {
    console.log('🚀 ~ language:', language)
    const persona = await getPersonaById(personaId)
    const defaultPrompt = await getPromptTemplate()

    let prompt =
        persona?.chat_prompt +
        `\n\n「指定名前」：\n${persona?.name}\n\n「指定情報」：\n${persona?.other_description}\n\n「与えられた情報」:\n${persona?.profile_description}`

    if (!persona?.chat_prompt) {
        prompt =
            defaultPrompt?.chat_prompt +
            `\n\n「指定名前」：\n${persona?.name}\n\n「指定情報」：\n${persona?.other_description}\n\n「与えられた情報」:\n${persona?.profile_description}`
    }

    prompt +=
        language === 'en'
            ? 'IMPORTANT: 英語でのみ回答してください。'
            : 'IMPORTANT: 日本語でのみ回答してください。'

    const systemPrompt = prompt

    const chatHistory = await getChatLogsByConversationId(conversationId)

    const messages = [
        { role: 'system', content: systemPrompt },
        ...(chatHistory ?? []).map(({ role, content }) => ({ role, content })),
        { role: 'user', content: question },
    ]

    await createChatLog({
        persona_id: personaId,
        conversation_id: conversationId,
        content: question,
        prompt: systemPrompt,
        role: 'user',
        model: 'gpt-4o',
    })

    const apiKey = await loadOpenAIKey()

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
            model: 'gpt-4o',
            messages: messages,
            max_tokens: 4000,
            temperature: 0.7,
            top_p: 1,
            frequency_penalty: 0,
            presence_penalty: 0,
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
