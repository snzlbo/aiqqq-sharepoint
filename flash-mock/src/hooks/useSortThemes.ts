import type { IdeaThemeType } from '../types/idea.types.ts'

export function useSortThemes(prevItems: IdeaThemeType[], themeId: number) {
    // themeId と一致する要素だけを抽出
    const matched = prevItems.filter((theme) => theme.id === themeId)
    // themeId と一致しない要素を元の順序で抽出
    const others = prevItems.filter((theme) => theme.id !== themeId)
    // 先頭に matched、後ろに others
    return [...matched, ...others]
}
