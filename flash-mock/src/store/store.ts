import { atom } from 'nanostores'
import type { FilterCriteria } from '../types/filter.types.ts'

export type StoresType = {
    isBackfaceScrollingDisabled?: boolean
    isAppBarScrolled?: boolean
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

export const faqOpened = atom<boolean>(false)

export const settingOpened = atom<boolean>(false)

//追加予定
