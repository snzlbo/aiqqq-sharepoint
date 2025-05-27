import { atom } from 'nanostores'
import { type IdeaThemeType } from '../types/idea.types.ts'

export const themeArrayStore = atom<IdeaThemeType[]>([])
export const themeDetailStore = atom<IdeaThemeType | null>(null)
