import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

import ja_onboardingSlide from 'package/mock-components/locale/ja/onboardingSlide.json'
import en_onboardingSlide from 'package/mock-components/locale/en/onboardingSlide.json'

import ja_common from './locale/ja/common.json'
import en_common from './locale/en/common.json'
import ja_faq from './locale/ja/faq.json'
import en_faq from './locale/en/faq.json'
import ja_filter from './locale/ja/filter.json'
import en_filter from './locale/en/filter.json'
import ja_generator from './locale/ja/generator.json'
import en_generator from './locale/en/generator.json'
import ja_idea from './locale/ja/idea.json'
import en_idea from './locale/en/idea.json'
import ja_onboarding from './locale/ja/onboarding.json'
import en_onboarding from './locale/en/onboarding.json'
import ja_setting from './locale/ja/setting.json'
import en_setting from './locale/en/setting.json'

i18n.use(initReactI18next).init({
    resources: {
        ja: {
            translation: {
                onboardingSlide: ja_onboardingSlide,
                common: ja_common,
                faq: ja_faq,
                filter: ja_filter,
                generator: ja_generator,
                idea: ja_idea,
                onboarding: ja_onboarding,
                setting: ja_setting,
            },
        },
        en: {
            translation: {
                onboardingSlide: en_onboardingSlide,
                common: en_common,
                faq: en_faq,
                filter: en_filter,
                generator: en_generator,
                idea: en_idea,
                onboarding: en_onboarding,
                setting: en_setting,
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
