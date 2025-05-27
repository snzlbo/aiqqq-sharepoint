export interface IdeaThemeType {
    id: number
    name: string
    groups: IdeaGroupType[]
    isNew: boolean
    updateIdeas?: (
        theme_id: number,
        group_id: number,
        ideas: IdeaType[]
    ) => void
}

export interface IdeaGroupType {
    id: number
    keywords: string[]
    isNew: boolean
    ideas: IdeaType[]
    setInput?: (keyword: string[]) => void
    updateIdeas?: (group_id: number, ideas: IdeaType[]) => void
    theme_id?: number
    themeName: string
}

export interface IdeaType {
    id: number
    generation_id: number
    title: string
    description: string
    idea_prompt: string
    image_prompt: string
    pinned: boolean
    s3_url: string
    score: number
    loaded?: boolean
    hierarchy: number
    order?: number
    edited?: boolean
    image_file?: ArrayBuffer | Blob | null
    is_generating?: boolean
    theme_id?: number
    group_id?: number
    isNew?: boolean
    flipProps?: object
    created_date: string
    keywords: string[]
    onUpdate?: (id: number, bookmark: boolean, s3_url: string) => void
    onStartGenerate?: (idea_id: number, is_generating: boolean) => void
}