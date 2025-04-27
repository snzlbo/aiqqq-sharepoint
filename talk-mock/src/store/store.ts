import { atom } from 'nanostores'

export type StoresType = {
    isBackfaceScrollingDisabled?: boolean
    isPersonaDetailOpened?: boolean
    isPersonaTalkOpened?: boolean
    isPersonaRegisterOpened?: boolean
    isBottomAppBarOpened?: boolean
    isHomeOpened?: boolean
    isFaqOpened?: boolean
    isSettingOpened?: boolean
    initialCurrentPersonaId?: string
    isOnboardingOpened?: boolean
    isShowOptionalOnboarding?: boolean
    languageState?: 'ja' | 'en'
    //追加予定
}

export const BackfaceScrollingDisabled = atom<boolean>(false)

export const personaDetailOpened = atom<boolean>(false)

export const personaTalkOpened = atom<boolean>(false)

export const personaRegisterOpened = atom<boolean>(false)

export const bottomAppBarOpened = atom<boolean>(true)

export const homeOpened = atom<boolean>(false)

export const homeScrollingPosition = atom<number>(0)

export const homePositionShift = atom<number>(0)

export const homeCurrentGroupId = atom<string>('')

export const talkStarted = atom<boolean>(false)

export const talkLogChanging = atom<boolean>(false)

export const talkLogRemoving = atom<boolean>(false)

export const talkCtlKeyMode = atom<boolean>(false)

export const faqOpened = atom<boolean>(false)

export const settingOpened = atom<boolean>(false)

export const currentPersonaId = atom<string>('')

export const multipleSelectMode = atom<boolean>(false)

export const selectedPersonaIds = atom<string[]>([])

export const groupFilterWord = atom<string>('')

export const sortOrder = atom<'asc' | 'desc'>('asc')

export const onboardingOpened = atom<boolean>(false)

export const showOptionalOnboarding = atom<boolean>(true)

export const exportMode = atom<boolean>(false)

export const language = atom<'ja' | 'en'>('ja')
//追加予定
