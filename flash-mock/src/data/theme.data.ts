import { type IdeaThemeType } from '../types/idea.types.ts'
import { Groups } from '@data/group.data.ts'

export const Themes: IdeaThemeType[] = [
    {
        id: 0,
        name: '2030年のレストラン',
        groups: Groups,
        filterCriteria: 'none',
        isNew: false,
    },
    {
        id: 1,
        name: '2040年のレストラン',
        groups: Groups,
        filterCriteria: 'none',
        isNew: false,
    },
]
