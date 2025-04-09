import { atom } from 'nanostores'

export type StoresType = {
    isBackfaceScrollingDisabled?: boolean
    isPersonaDetailOpened?: boolean
    isBottomAppBarOpened?: boolean
    isFaqOpened?: boolean
    isSettingOpened?: boolean
    //追加予定
}

export const BackfaceScrollingDisabled = atom<boolean>(false)

export const personaDetailOpened = atom<boolean>(false)

export const bottomAppBarOpened = atom<boolean>(true)

export const faqOpened = atom<boolean>(false)

export const settingOpened = atom<boolean>(false)

//追加予定
