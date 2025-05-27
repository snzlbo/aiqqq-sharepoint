import { type IdeaGroupType } from '../types/idea.types.ts'
import { Ideas, IdeasEn } from '@data/idea.data.ts'

export const Groups: IdeaGroupType[] = [
    {
        id: 0,
        keywords: [],
        isNew: false,
        ideas: Ideas,
    },
    {
        id: 1,
        keywords: ['ドローン', '手ぶら', '未来'],
        isNew: false,
        ideas: Ideas,
    },
    {
        id: 2,
        keywords: ['未来', 'モバイル', 'エコ'],
        isNew: false,
        ideas: Ideas,
    },
]

export const CandidateKeywords = [
    '農業',
    'AR',
    'VR',
    'バイオテクノロジー',
    '近未来',
    'AI',
    'ドローン',
    'エシカル消費',
]

export const RandomKeywords = [
    'ランダムキーワード1',
    'ランダムキーワード2',
    'ランダムキーワード3',
    'ランダムキーワード4',
    'ランダムキーワード5',
    'ランダムキーワード6',
    'ランダムキーワード7',
    'ランダムキーワード8',
    'ランダムキーワード9',
    'ランダムキーワード10',
]

export const CombinedKeywords = [...CandidateKeywords, ...RandomKeywords]

export const GroupsEn: IdeaGroupType[] = [
    {
        id: 0,
        keywords: [],
        isNew: false,
        ideas: IdeasEn,
    },
    {
        id: 1,
        keywords: ['Drones', 'Empty-handed', 'Future'],
        isNew: false,
        ideas: IdeasEn,
    },
    {
        id: 2,
        keywords: ['Future', 'Mobile', 'Ecology'],
        isNew: false,
        ideas: IdeasEn,
    },
]

export const CandidateKeywordsEn = [
    'Agriculture',
    'AR',
    'VR',
    'Biotechnology',
    'Near future',
    'AI',
    'Drones',
    'Ethical consumption',
]

export const RandomKeywordsEn = [
    'random keyword 1',
    'random keyword 2',
    'random keyword 3',
    'random keyword 4',
    'random keyword 5',
    'random keyword 6',
    'random keyword 7',
    'random keyword 8',
    'random keyword 9',
    'random keyword 10',
]

export const CombinedKeywordsEn = [...CandidateKeywordsEn, ...RandomKeywordsEn]
