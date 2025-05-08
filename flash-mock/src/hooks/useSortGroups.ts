import type { IdeaGroupType } from '../types/idea.types.ts'

export function useSortGroups(prevItems: IdeaGroupType[], groupId: number) {
    // groupId と一致する要素だけを抽出
    const matched = prevItems.filter((group) => group.id === groupId)
    // groupId と一致しない要素を元の順序で抽出
    const others = prevItems.filter((group) => group.id !== groupId)
    // 先頭に matched、後ろに others
    return [...matched, ...others]
}
