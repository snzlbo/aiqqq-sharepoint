import { atom } from 'nanostores'
import type { FilterCriteria } from '../types/filter.types.ts'

export type StoresType = {
    isBackfaceScrollingDisabled?: boolean
    isAppBarScrolled?: boolean
    isHomeOpened?: boolean
    isIdeaDetailGroupOpened?: boolean
    isFaqOpened?: boolean
    isSettingOpened?: boolean
    //追加予定
}

export const BackfaceScrollingDisabled = atom<boolean>(false)

export const AppBarScrolled = atom<boolean>(false)

export const filterStatus = atom<FilterCriteria>('none')

export const themeFieldFocused = atom<boolean>(false)

export const themeInput = atom<string>('')

export const suggestKeywordsOpen = atom<boolean>(false)

export const additionalKeywordsOpen = atom<boolean>(false)

export const additionalKeywordsInput = atom<string[]>([])

export const homeOpened = atom<boolean>(false)

export const homeScrollingPosition = atom<number>(0)

export const homePositionShift = atom<number>(0)

export const ideaDetailGroupOpened = atom<boolean>(false)

export const ideaDetailGroupClosing = atom<boolean>(false)

export const currentIdeaThemeId = atom<number>(0)

export const currentIdeaGroupId = atom<number>(0)

export const currentIdeaId = atom<number>(0)

export const faqOpened = atom<boolean>(false)

export const settingOpened = atom<boolean>(false)

export const exportMode = atom<boolean>(false)

//追加予定
