import type { Scene } from 'package/mock-components/astro-templates/Scene.type.ts'

export const Scenes: Scene[] = [
    {
        id: '1',
        state: 'normal',
        name: 'ホーム画面',
        url: '/home',
        description: 'ホーム画面',
    },
    {
        id: '2',
        state: 'normal',
        name: 'アイデア詳細画面',
        url: '/idea-detail-groups',
        description: 'アイデア詳細モーダルが開いた状態',
    },
    {
        id: '3',
        state: 'normal',
        name: '設定画面',
        url: '/setting',
        description: '設定画面',
    },
    {
        id: '4',
        state: 'normal',
        name: 'FAQ画面',
        url: '/faq',
        description: 'FAQ画面',
    },
    {
        id: '5',
        state: 'normal',
        name: 'オンボーディング',
        url: '/onboarding',
        description: 'オンボーディングが表示された状態',
    },
    {
        id: '6',
        state: 'normal',
        name: 'オンボーディング（必須スライドのみ）',
        url: '/onboarding-require',
        description:
            '「次回から表示しない」をチェック済みでオンボーディングが表示された状態',
    },
    {
        id: '7',
        state: 'normal',
        name: 'コンテンツが空の場合',
        url: '/no-content',
        description: 'アイデアのテーマがまだ一つもない状態',
    },
]
