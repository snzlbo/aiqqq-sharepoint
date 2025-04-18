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
]
