import { addDataWithFK, openDB } from './base.ts'
import type {
    PromptTemplate,
    UpdatePromptTemplateDto,
} from '../../types/Prompt.types.ts'

const createPromptTemplate = async ({
    chat_prompt,
    format_extraction_prompt,
}: {
    chat_prompt: string
    format_extraction_prompt: string
}) => {
    try {
        const promptData = {
            chat_prompt,
            format_extraction_prompt,
            created_date: new Date().toISOString(),
        }

        const promptId = await addDataWithFK('PromptTemplate', promptData)
        return promptId
    } catch (error) {
        console.error('Error adding prompt template:', error)
    }
}

const getPromptTemplate = async (): Promise<PromptTemplate | null> => {
    try {
        const db = await openDB()
        const tx = db.transaction('PromptTemplate', 'readonly')
        const store = tx.objectStore('PromptTemplate')
        const request = store.getAll()

        return new Promise((resolve, reject) => {
            request.onsuccess = () => {
                const results = request.result || []
                resolve(results[0] || null)
            }
            request.onerror = () => reject(request.error)
        })
    } catch (error) {
        console.error('Error in getPromptTemplate:', error)
        return null
    }
}

const updatePromptTemplate = async (
    data: UpdatePromptTemplateDto
): Promise<boolean> => {
    try {
        const db = await openDB()
        const tx = db.transaction('PromptTemplate', 'readwrite')
        const store = tx.objectStore('PromptTemplate')
        const getRequest = store.get(data.id)

        return new Promise((resolve, reject) => {
            getRequest.onsuccess = () => {
                const existingData = getRequest.result
                if (!existingData) {
                    reject(new Error('Template not found'))
                    return
                }

                const updatedData = {
                    ...existingData,
                    ...data,
                    created_date: existingData.created_date,
                }

                const updateRequest = store.put(updatedData)
                updateRequest.onsuccess = () => resolve(true)
                updateRequest.onerror = () => reject(updateRequest.error)
            }
            getRequest.onerror = () => reject(getRequest.error)
        })
    } catch (error) {
        console.error('Error in updatePromptTemplate:', error)
        return false
    }
}

const deletePromptTemplate = async (id: number): Promise<boolean> => {
    try {
        const db = await openDB()
        const tx = db.transaction('PromptTemplate', 'readwrite')
        const store = tx.objectStore('PromptTemplate')
        const request = store.delete(id)

        return new Promise((resolve, reject) => {
            request.onsuccess = () => resolve(true)
            request.onerror = () => reject(request.error)
        })
    } catch (error) {
        console.error('Error in deletePromptTemplate:', error)
        return false
    }
}

export {
    createPromptTemplate,
    getPromptTemplate,
    updatePromptTemplate,
    deletePromptTemplate,
}
