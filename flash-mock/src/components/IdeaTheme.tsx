import {
    type IdeaGroupType,
    type IdeaThemeType,
    type IdeaType,
} from '../types/idea.types.ts'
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
const IdeaTheme = ({
    id,
    name,
    groups,
    isNew,
    updateIdeas = () => {},
}: IdeaThemeType) => {
    const [groupArray, setGroupArray] = useState<IdeaGroupType[]>(groups)

    function setInput(keywords: string[]) {
        themeFieldFocused.set(true)
        suggestKeywordsOpen.set(false)
        additionalKeywordsOpen.set(true)
        themeInput.set(name)
        additionalKeywordsInput.set(keywords)
    }

    const handleUpdateIdeas = (group_id: number, ideas: IdeaType[]) => {
        updateIdeas(id, group_id, ideas)
    }

    return (
        <section className={`IdeaTheme`}>
            <div className="head">
                <h1 className="name">{name}</h1>
                <Btn size="sm" color="primary" label="パワーポイント出力" />
            </div>
            <div className="groups">
                {groups.map((group) => (
                    <IdeaGroup
                        key={group.id}
                        theme_id={id}
                        {...group}
                        setInput={setInput}
                        updateIdeas={handleUpdateIdeas}
                    />
                ))}
            </div>
        </section>
    )
}

export default IdeaTheme
