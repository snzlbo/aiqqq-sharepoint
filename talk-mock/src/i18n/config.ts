import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

import ja_dropZone from 'package/mock-components/locale/ja/dropZone.json'
import en_dropZone from 'package/mock-components/locale/en/dropZone.json'
import ja_onboardingSlide from 'package/mock-components/locale/ja/onboardingSlide.json'
import en_onboardingSlide from 'package/mock-components/locale/en/onboardingSlide.json'

import ja_common from './locale/ja/common.json'
import en_common from './locale/en/common.json'
import ja_dummy from './locale/ja/dummy.json'
import en_dummy from './locale/en/dummy.json'
import ja_extractPromptSetting from './locale/ja/extractPromptSetting.json'
import en_extractPromptSetting from './locale/en/extractPromptSetting.json'
import ja_faq from './locale/ja/faq.json'
import en_faq from './locale/en/faq.json'
import ja_imageSetting from './locale/ja/imageSetting.json'
import en_imageSetting from './locale/en/imageSetting.json'
import ja_onboarding from './locale/ja/onboarding.json'
import en_onboarding from './locale/en/onboarding.json'
import ja_listSetting from './locale/ja/listSetting.json'
import en_listSetting from './locale/en/listSetting.json'
import ja_multipleSelect from './locale/ja/multipleSelect.json'
import en_multipleSelect from './locale/en/multipleSelect.json'
import ja_persona from './locale/ja/persona.json'
import en_persona from './locale/en/persona.json'
import ja_personaDetail from './locale/ja/personaDetail.json'
import en_personaDetail from './locale/en/personaDetail.json'
import ja_personaImport from './locale/ja/personaImport.json'
import en_personaImport from './locale/en/personaImport.json'
import ja_personaRegister from './locale/ja/personaRegister.json'
import en_personaRegister from './locale/en/personaRegister.json'
import ja_personaTalk from './locale/ja/personaTalk.json'
import en_personaTalk from './locale/en/personaTalk.json'
import ja_setting from './locale/ja/setting.json'
import en_setting from './locale/en/setting.json'
import ja_suggestForm from './locale/ja/suggestForm.json'
import en_suggestForm from './locale/en/suggestForm.json'

i18n.use(initReactI18next).init({
    resources: {
        ja: {
            translation: {
                dropZone: ja_dropZone,
                onboardingSlide: ja_onboardingSlide,
                common: ja_common,
                dummy: ja_dummy,
                extractPromptSetting: ja_extractPromptSetting,
                faq: ja_faq,
                imageSetting: ja_imageSetting,
                listSetting: ja_listSetting,
                multipleSelect: ja_multipleSelect,
                onboarding: ja_onboarding,
                persona: ja_persona,
                personaDetail: ja_personaDetail,
                personaImport: ja_personaImport,
                personaRegister: ja_personaRegister,
                personaTalk: ja_personaTalk,
                setting: ja_setting,
                suggestForm: ja_suggestForm,
            },
        },
        en: {
            translation: {
                dropZone: en_dropZone,
                onboardingSlide: en_onboardingSlide,
                common: en_common,
                dummy: en_dummy,
                extractPromptSetting: en_extractPromptSetting,
                faq: en_faq,
                imageSetting: en_imageSetting,
                listSetting: en_listSetting,
                multipleSelect: en_multipleSelect,
                onboarding: en_onboarding,
                persona: en_persona,
                personaDetail: en_personaDetail,
                personaImport: en_personaImport,
                personaRegister: en_personaRegister,
                personaTalk: en_personaTalk,
                setting: en_setting,
                suggestForm: en_suggestForm,
            },
        },
    },
    lng: 'ja',
    fallbackLng: 'en',
    interpolation: { escapeValue: false },
    react: {
        transKeepBasicHtmlNodesFor: ['br', 'strong', 'span', 'a'],
    },
})

export default i18n
