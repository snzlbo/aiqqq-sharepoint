import type { PersonaTypes, PersonaGroupTypes } from '../types/Persona.types.ts'
import person1Image from '@assets/images/placeholder/person1.webp'
import person2Image from '@assets/images/placeholder/person2.webp'
export const DummyPersonaData: PersonaTypes[] = [
    {
        id: 'hash',
        name: '田中 絵里',
        age: 32, //追加
        profile_description: '',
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
    },
    {
        id: 'hash',
        name: 'テスト太郎',
        age: 20, //追加
        profile_description: '',
        other_description: 'テスト肩書きテスト肩書きテスト肩書きテスト肩書き',
        original_file_path: person2Image.src,
        thumb_file_path: person2Image.src,
        created_at: '',
        extraction_prompt: '',
        format_extraction_prompt: '',
        chat_prompt: '',
        status: 'done',
        dalle_prompt: '',
    },
    {
        id: 'hash',
        name: '長い名前の場合長い名前の場合長い名前の場合長い名前の場合',
        age: 100, //追加
        profile_description: '',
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
    },
]

export const DummyPersonaGroupData: PersonaGroupTypes[] = [
    {
        id: 'dummyGroupHash1',
        name: '家電メーカーサイトリニューアル',
    },
    {
        id: 'dummyGroupHash2',
        name: '住宅メーカーサイトリニューアル',
    },
]
