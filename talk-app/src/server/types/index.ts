export interface GroupedPersonas {
    [groupId: string]: {
        groupName: string
        personas: Persona[]
    }
}
