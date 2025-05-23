import { addDataWithFK, openDB } from './base.ts'
import type {
    ExpertMode,
    UpdateExpertModeDto,
} from '../../types/Expert.types.ts'

// Creates a new ExpertMode entry with provided chat and extraction prompts
const createExpertMode = async ({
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
            created_at: new Date().toISOString(),
        }

        const promptId = await addDataWithFK('ExpertMode', promptData)
        return promptId
    } catch (error) {
        console.error('Error adding prompt template:', error)
    }
}

// Retrieves the first available ExpertMode configuration from the database
const getExpertMode = async (): Promise<ExpertMode | null> => {
    try {
        const db = await openDB()
        const tx = db.transaction('ExpertMode', 'readonly')
        const store = tx.objectStore('ExpertMode')
        const request = store.getAll()

        return new Promise((resolve, reject) => {
            request.onsuccess = () => {
                const results = request.result || []
                resolve(results[0] || null)
            }
            request.onerror = () => reject(request.error)
        })
    } catch (error) {
        console.error('Error in getExpertMode:', error)
        return null
    }
}

// Updates an existing ExpertMode entry identified by its ID
const updateExpertMode = async (
    data: UpdateExpertModeDto
): Promise<boolean> => {
    try {
        const db = await openDB()
        const tx = db.transaction('ExpertMode', 'readwrite')
        const store = tx.objectStore('ExpertMode')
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
                    created_at: existingData.created_at,
                }

                const updateRequest = store.put(updatedData)
                updateRequest.onsuccess = () => resolve(true)
                updateRequest.onerror = () => reject(updateRequest.error)
            }
            getRequest.onerror = () => reject(getRequest.error)
        })
    } catch (error) {
        console.error('Error in updateExpertMode:', error)
        return false
    }
}

// Deletes an ExpertMode entry by its ID
const deleteExpertMode = async (id: number): Promise<boolean> => {
    try {
        const db = await openDB()
        const tx = db.transaction('ExpertMode', 'readwrite')
        const store = tx.objectStore('ExpertMode')
        const request = store.delete(id)

        return new Promise((resolve, reject) => {
            request.onsuccess = () => resolve(true)
            request.onerror = () => reject(request.error)
        })
    } catch (error) {
        console.error('Error in deleteExpertMode:', error)
        return false
    }
}

export { createExpertMode, getExpertMode, updateExpertMode, deleteExpertMode }
