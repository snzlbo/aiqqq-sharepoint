export const loadOpenAIKey = async (): Promise<string> => {
    try {
        const res = await fetch('/api.json')
        if (!res.ok) {
            throw new Error(
                `Failed to load API key: ${res.status} ${res.statusText}`
            )
        }
        const data = await res.json()

        if (!data || !data[0] || !data[0].OPENAI_API_KEY) {
            throw new Error('API key not found in configuration')
        }

        return data[0].OPENAI_API_KEY
    } catch (error) {
        console.error('Error loading OpenAI API key:', error)
        throw new Error(
            'Failed to load OpenAI API key. Please check your configuration.'
        )
    }
}

export const loadGeminiKey = async (): Promise<string> => {
    try {
        const res = await fetch('/api.json')
        if (!res.ok) {
            throw new Error(
                `Failed to load API key: ${res.status} ${res.statusText}`
            )
        }
        const data = await res.json()

        if (!data || !data[0] || !data[0].GEMINI_API_KEY) {
            throw new Error('API key not found in configuration')
        }

        return data[0].GEMINI_API_KEY
    } catch (error) {
        console.error('Error loading GEMINI_API_KEY:', error)
        throw new Error(
            'Failed to load GEMINI_API_KEY. Please check your configuration.'
        )
    }
}
