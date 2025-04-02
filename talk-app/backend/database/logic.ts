import { getPromptTemplate } from '../database/prompt.ts'
import { createGroup, listGroups } from './group.ts'
import { createPersona } from './persona.ts'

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
          console.log('🚀 ~ reader.onload= ~ personas:', personas)
          const prompts = await getPromptTemplate()
          const groups = await listGroups()

          for (const persona of personas) {
            let group_id: number | undefined = undefined
            const selectedGroupId = groups.findIndex(
              (item) => item.name === (personas.group_name ?? 'Unknown Group')
            )
            if (selectedGroupId === -1) {
              group_id = await createGroup(personas.name)
            } else {
              group_id = selectedGroupId
            }
            const thumb_file = await base64ToBlob(persona.profile_image_base64)
            const id = await createPersona({
              other_description: persona.description,
              group_id,
              img_gen_model: persona.model,
              name: persona.name,
              profile_description: persona.profile_description,
              original_file: persona.id,
              thumb_file,
              format_extraction_prompt: prompts?.format_extraction_prompt,
              chat_prompt: prompts?.chat_prompt,
            })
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
