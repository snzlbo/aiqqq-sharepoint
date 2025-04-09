export interface IdeaThemeType {
    id: number
    name: string
    groups: IdeaGroupType[]
    isNew: boolean
}

export interface IdeaGroupType {
    id: number
    keywords: string[]
    isNew: boolean
    ideas: IdeaType[]
    setInput?: (keyword: string[]) => void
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
    onUpdate?: (id: number, bookmark: boolean, s3_url: string) => void
    flipProps?: object
}
