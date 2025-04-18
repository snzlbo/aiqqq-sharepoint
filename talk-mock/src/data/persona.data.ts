import type { PersonaTypes, PersonaGroupTypes } from '../types/Persona.types.ts'
import person1Image from '@assets/images/placeholder/person1.webp'
import person2Image from '@assets/images/placeholder/person2.webp'
export const DummyPersonaData: PersonaTypes[] = [
    {
        id: 'hash',
        name: 'テスト太郎',
        profile_description:
            '## 基本情報\n\n- 性別\n- 年齢\n- 職業\n- 年収\n- 在住地域（市町村）\n- 結婚有無\n- 家族構成\n- 生活家族構成\n- 趣味\n\n## 詳細な人格\n\n### ビッグファイブ特性スコア:各項目を0-100でスコアリング\n\n- 開放性:\n- 誠実性\n- 外向性\n- 協調性\n- 神経症傾向\n\n### 価値観と信念:最も重視する価値、重視しない価値それぞれのTOP3を選択してください。\n\n1. 自己主導：独立した思考と行動、創造性、探求を重視する。\n2. 刺激：興奮、新規性、人生における挑戦を求める。\n3. 快楽主義：自己の喜びや感覚的な満足を追求する。\n4. 達成：個人的な成功を通じて社会的な基準に従って能力を示すことを重視する。\n5. 権力：社会的地位とステータス、人やリソースの支配や制御を重視する。\n6. 安全：社会、関係、自己の安全性、調和、安定を重視する。\n7. 同調：社会的期待や規範に反する行動、傾向、衝動の抑制を重視する。\n8. 伝統：文化や宗教によって提供される習慣や考えの尊重、受容、関与を',
        other_description:
            'こだわりデザインSNSインフルエンサーこだわりデザインこだわりデザイン',
        original_file_path: person1Image.src,
        thumb_file_path: person1Image.src,
        created_at: '',
        extraction_prompt: '',
        format_extraction_prompt: '',
        chat_prompt: '',
        status: 'done',
        dalle_prompt: '',
        group: 'HONDA作業',
    },
    {
        id: 'hash',
        name: '田中 絵里',
        profile_description:
            '## 基本情報\n\n- 性別\n- 年齢\n- 職業\n- 年収\n- 在住地域（市町村）\n- 結婚有無\n- 家族構成\n- 生活家族構成\n- 趣味\n\n## 詳細な人格\n\n### ビッグファイブ特性スコア:各項目を0-100でスコアリング\n\n- 開放性:\n- 誠実性\n- 外向性\n- 協調性\n- 神経症傾向\n\n### 価値観と信念:最も重視する価値、重視しない価値それぞれのTOP3を選択してください。\n\n1. 自己主導：独立した思考と行動、創造性、探求を重視する。\n2. 刺激：興奮、新規性、人生における挑戦を求める。\n3. 快楽主義：自己の喜びや感覚的な満足を追求する。\n4. 達成：個人的な成功を通じて社会的な基準に従って能力を示すことを重視する。\n5. 権力：社会的地位とステータス、人やリソースの支配や制御を重視する。\n6. 安全：社会、関係、自己の安全性、調和、安定を重視する。\n7. 同調：社会的期待や規範に反する行動、傾向、衝動の抑制を重視する。\n8. 伝統：文化や宗教によって提供される習慣や考えの尊重、受容、関与を',
        other_description: '都内在住、IT企業CS部署中堅社員',
        original_file_path: person2Image.src,
        thumb_file_path: person2Image.src,
        created_at: '',
        extraction_prompt: '',
        format_extraction_prompt: '',
        chat_prompt: '',
        status: 'done',
        dalle_prompt: '',
        group: 'テスト作業',
    },
    {
        id: 'hash',
        name: '長い名前の場合長い名前の場合長い名前の場合長い名前の場合',
        profile_description:
            '## 基本情報\n\n- 性別\n- 年齢\n- 職業\n- 年収\n- 在住地域（市町村）\n- 結婚有無\n- 家族構成\n- 生活家族構成\n- 趣味\n\n## 詳細な人格\n\n### ビッグファイブ特性スコア:各項目を0-100でスコアリング\n\n- 開放性:\n- 誠実性\n- 外向性\n- 協調性\n- 神経症傾向\n\n### 価値観と信念:最も重視する価値、重視しない価値それぞれのTOP3を選択してください。\n\n1. 自己主導：独立した思考と行動、創造性、探求を重視する。\n2. 刺激：興奮、新規性、人生における挑戦を求める。\n3. 快楽主義：自己の喜びや感覚的な満足を追求する。\n4. 達成：個人的な成功を通じて社会的な基準に従って能力を示すことを重視する。\n5. 権力：社会的地位とステータス、人やリソースの支配や制御を重視する。\n6. 安全：社会、関係、自己の安全性、調和、安定を重視する。\n7. 同調：社会的期待や規範に反する行動、傾向、衝動の抑制を重視する。\n8. 伝統：文化や宗教によって提供される習慣や考えの尊重、受容、関与を',
        other_description:
            '長い肩書きインフルエンサー長い肩書きインフルエンサー長い肩書きインフルエンサー長い肩書きインフルエンサー長い肩書きインフルエンサー',
        original_file_path: person2Image.src,
        thumb_file_path: person2Image.src,
        created_at: '',
        extraction_prompt: '',
        format_extraction_prompt: '',
        chat_prompt: '',
        status: 'done',
        dalle_prompt: '',
        group: '',
    },
]

export const DummyPersonaGroupData: PersonaGroupTypes[] = [
    {
        id: 'dummyGroupHash1',
        name: '家電メーカーサイトリニューアル',
        personaList: [],
    },
    {
        id: 'dummyGroupHash2',
        name: 'テストグループ',
        personaList: [],
    },
]

/**
 * リストレンダリング用のダミー配列
 */
const expandedDummyPersonaData: PersonaTypes[] = Array.from(
    { length: DummyPersonaData.length * 4 },
    (_, i) => DummyPersonaData[i % DummyPersonaData.length]
)
const numberedDummyPersonaData1: PersonaTypes[] = expandedDummyPersonaData.map(
    (persona) => ({
        ...persona,
        id: Math.random().toString(36).substring(2, 10),
        group_id: 'dummyGroupHash1',
        group: '家電メーカーサイトリニューアル',
    })
)
numberedDummyPersonaData1[0].id = 'test' //モックの初期表示用の1つ目のペルソナのid

const numberedDummyPersonaData2: PersonaTypes[] = expandedDummyPersonaData.map(
    (persona) => ({
        ...persona,
        id: Math.random().toString(36).substring(2, 10),
        group_id: 'dummyGroupHash2',
        group: 'テストグループ',
    })
)

export const CombineDummyPersonaData: PersonaTypes[] = [
    ...numberedDummyPersonaData1,
    ...numberedDummyPersonaData2,
]
