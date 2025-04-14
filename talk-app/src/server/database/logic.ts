import { getPromptTemplate } from '../database/prompt.ts'
import type { CreatePersonaDto } from '../../types/Persona.types.ts'
import { createGroup, listGroups } from './group.ts'
import { createPersona, getPersonaById } from './persona.ts'

export const base64ToBlob = async (base64Image: string): Promise<Blob> => {
    return new Promise((resolve, reject) => {
        try {
            const byteChars = atob(base64Image.split(',')[1])
            const byteArray = new Uint8Array(byteChars.length)

            for (let i = 0; i < byteChars.length; i++) {
                byteArray[i] = byteChars.charCodeAt(i)
            }
            resolve(new Blob([byteArray], { type: 'image/png' }))
        } catch (error) {
            reject('Error converting base64 to Blob')
        }
    })
}

export const blobToBase64 = (blob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader()

        reader.onloadend = () => {
            if (typeof reader.result === 'string') {
                resolve(reader.result)
            } else {
                reject('Error converting Blob to base64')
            }
        }

        reader.onerror = () => {
            reject('Error reading the Blob')
        }

        reader.readAsDataURL(blob)
    })
}

export const loadPersonasFromFile = async (file: File): Promise<void> => {
    if (!(file instanceof Blob)) {
        console.error('Expected a File or Blob object')
        return
    }

    return new Promise((resolve, reject) => {
        const reader = new FileReader()

        reader.onload = async () => {
            try {
                if (typeof reader.result === 'string') {
                    const data = JSON.parse(reader.result)
                    const personas = data.personas
                    const prompts = await getPromptTemplate()
                    const groups = await listGroups()

                    for (const persona of personas) {
                        const thumb_file = await base64ToBlob(
                            persona.profile_image_base64
                        )
                        const payload = {
                            other_description: persona.description,
                            img_gen_model: persona.model,
                            name: persona.name,
                            profile_description: persona.profile_description,
                            original_file: persona.id,
                            thumb_file,
                            format_extraction_prompt:
                                prompts?.format_extraction_prompt,
                            chat_prompt: prompts?.chat_prompt,
                        } as CreatePersonaDto
                        if (persona.group_name) {
                            console.log(persona.group_name)
                            let group_id: number | undefined = undefined
                            const selectedGroupId = groups.findIndex(
                                (item) => item.name === persona.group_name
                            )
                            if (selectedGroupId === -1) {
                                group_id = await createGroup(persona.group_name)
                            } else {
                                group_id = selectedGroupId
                            }
                            payload.group_id = group_id
                        }

                        const id = await createPersona(payload)
                        console.log(`Created persona with ID: ${id}`)
                    }
                    resolve()
                }
            } catch (error) {
                reject('Error parsing JSON or creating personas')
            }
        }

        reader.onerror = () => {
            reject('Error reading the file')
        }

        reader.readAsText(file)
    })
}

export const exportPersonas = async (personaIds: number[]): Promise<Blob> => {
    try {
        const personas = await Promise.all(
            personaIds.map(async (id) => {
                const persona = await getPersonaById(id)
                if (persona) {
                    const profile_image_base64 = await blobToBase64(
                        persona.thumb_file
                    )
                    console.log(
                        '🚀 ~ personaIds.map ~ profile_image_base64:',
                        profile_image_base64
                    )
                    return {
                        id: persona.id,
                        name: persona.name,
                        description: persona.other_description,
                        profile_description: persona.profile_description,
                        group_name: persona.group_id,
                        model: persona.img_gen_model,
                        profile_image_base64,
                    }
                }
                return null
            })
        )

        const validPersonas = personas.filter((persona) => persona !== null)

        if (validPersonas.length === 0) {
            throw new Error('No personas found for the given IDs')
        }

        const jsonString = JSON.stringify({ personas: validPersonas }, null, 2)
        const blob = new Blob([jsonString], { type: 'application/json' })

        return blob
    } catch (error) {
        throw new Error('Error exporting personas')
    }
}
