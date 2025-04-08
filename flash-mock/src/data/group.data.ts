import { type IdeaGroupType } from '../types/idea.types.ts'
import { Ideas } from '@data/idea.data.ts'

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
