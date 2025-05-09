import { type IdeaThemeType } from '../types/idea.types.ts'
export function getCurrentTheme(themeArray: IdeaThemeType[], themeId: number) {
    return themeArray.filter((theme) => theme.id === themeId)[0]
}

export function getCurrentGroup(
    themeArray: IdeaThemeType[],
    themeId: number,
    groupId: number
) {
    const theme = getCurrentTheme(themeArray, themeId)
    return theme.groups.filter((group) => group.id === groupId)[0]
}
