import { type IdeaGroupType, type IdeaThemeType } from '../types/idea.types.ts'
import { useState } from 'react'
import {
    themeFieldFocused,
    themeInput,
    suggestKeywordsOpen,
    additionalKeywordsOpen,
    additionalKeywordsInput,
} from '@store/store.ts'
import IdeaGroup from '@components/IdeaGroup'
import Btn from 'package/mock-components/Btn.tsx'
import { useStore } from '@nanostores/react'
const IdeaTheme = ({ id, name, groups, isNew }: IdeaThemeType) => {
    const [groupArray, setGroupArray] = useState<IdeaGroupType[]>(groups)

    function setInput(keywords: string[]) {
        themeFieldFocused.set(true)
        suggestKeywordsOpen.set(false)
        additionalKeywordsOpen.set(true)
        themeInput.set(name)
        additionalKeywordsInput.set(keywords)
    }

    return (
        <section className={`IdeaTheme`}>
            <div className="head">
                <h1 className="name">{name}</h1>
                <Btn size="sm" color="primary" label="パワーポイント出力" />
            </div>
            <div className="groups">
                {groupArray.map((group) => (
                    <IdeaGroup key={group.id} {...group} setInput={setInput} />
                ))}
            </div>
        </section>
    )
}

export default IdeaTheme
