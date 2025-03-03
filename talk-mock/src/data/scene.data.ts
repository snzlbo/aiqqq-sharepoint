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
        name: 'FAQモーダル',
        url: '/faq',
        description: 'FAQモーダルが開いた状態',
    },
    {
        id: '3',
        state: 'normal',
        name: '設定モーダル',
        url: '/setting',
        description: '設定モーダルが開いた状態',
    },
]
