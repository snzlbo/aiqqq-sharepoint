import type { Group } from '../../types/Group.types.ts'
import { addDataWithFK, openDB } from './base.ts'
import { getStore, handleRequest } from './base.ts'

export const createGroup = async (
    name: string
): Promise<number | undefined> => {
    return await addDataWithFK('Group', {
        created_date: new Date().toISOString(),
        name,
    })
}

export const updateGroup = async (id: number, name?: string): Promise<void> => {
    const store = await getStore('Group', 'readwrite')
    const group = await handleRequest(store.get(id))

    if (!group) throw new Error('Group not found')
    if (name) {
        const index = store.index('name')
        const existingGroup = await handleRequest(index.get(name))
        if (existingGroup && existingGroup.id !== id) {
            throw new Error('Another group with this name already exists')
        }
        group.name = name
    }

    group.updated_at = new Date().toISOString()
    await handleRequest(store.put(group))
}

export const deleteGroup = async (id: number): Promise<boolean> => {
    const store = await getStore('Group', 'readwrite')
    await handleRequest(store.delete(id))
    return true
}

export const listGroups = async (): Promise<Group[]> => {
    const store = await getStore('Group')
    const groups = await handleRequest(store.getAll())

    return (groups || []).sort(
        (a, b) =>
            new Date(b.updated_at || b.created_at).getTime() -
            new Date(a.updated_at || b.created_date).getTime()
    )
}
