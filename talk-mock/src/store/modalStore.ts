import { atom } from 'nanostores'

export type StoresType = {
    isFaqOpened?: boolean
    isSettingOpened?: boolean
    //追加予定
}

export const faqOpened = atom<boolean>(false)

export const settingOpened = atom<boolean>(false)

//追加予定
