import { atom } from 'nanostores'
import type { FilterCriteria } from '../types/filter.types.ts'

export type StoresType = {
    isBackfaceScrollingDisabled?: boolean
    isAppBarScrolled?: boolean
    isHomeOpened?: boolean
    isIdeaDetailGroupOpened?: boolean
    isFaqOpened?: boolean
    isSettingOpened?: boolean
    isOnboardingOpened?: boolean
    isShowOptionalOnboarding?: boolean
    languageState?: 'ja' | 'en'
    //追加予定
    isNoContent?: boolean //モックでコンテンツなしの状態を確認するためのみ使用します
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

export const editPromptOpened = atom<boolean>(false)

export const editImagePromptOpened = atom<boolean>(false)

export const settingOpened = atom<boolean>(false)

export const onboardingOpened = atom<boolean>(false)

export const showOptionalOnboarding = atom<boolean>(true)

export const exportMode = atom<boolean>(false)

export const cloneIdeaId = atom<number | null>(null)

export const language = atom<'ja' | 'en'>('ja')
