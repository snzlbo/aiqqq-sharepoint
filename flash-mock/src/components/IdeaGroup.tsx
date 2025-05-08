import { useEffect, useRef, useState, useMemo } from 'react'
import { Flipper, Flipped } from 'react-flip-toolkit'
import {
    filterStatus,
    ideaDetailGroupOpened,
    ideaDetailGroupClosing,
} from '@store/store.ts'
import { useStore } from '@nanostores/react'
import { gsap } from 'gsap'
import { ScrollToPlugin } from 'gsap/ScrollToPlugin'
gsap.registerPlugin(ScrollToPlugin)
import { type IdeaGroupType, type IdeaType } from '../types/idea.types.ts'
import Btn from 'package/mock-components/Btn'
import Idea from '@components/Idea'
import IdeaSkeleton from '@components/IdeaSkeleton'
import { useSortIdeas } from '../hooks/useSortIdeas.ts'
import { useTranslation } from 'react-i18next'

const ideaGroup = ({
    id,
    keywords,
    isNew,
    ideas,
    setInput = (keyword: string[]) => {},
    updateIdeas = () => {},
    theme_id = 0,
}: IdeaGroupType) => {
    const { t } = useTranslation()
    const IdeaGroupRef = useRef<HTMLDivElement>(null)
    const [ideaArray, setIdeaArray] = useState<IdeaType[]>(ideas)
    const [start, setStart] = useState(isNew)
    const isFilterState = useStore(filterStatus)
    const filteredItems = useMemo(() => {
        switch (isFilterState) {
            case 'bookmark':
                return ideaArray.filter((idea) => idea.pinned)
            case 'url':
                return ideaArray.filter((idea) => idea.s3_url.trim() !== '')
            case 'none':
            default:
                return ideaArray
        }
    }, [ideaArray, isFilterState])
    const isIdeaDetailGroupOpened = useStore(ideaDetailGroupOpened)
    const isIdeaDetailGroupClosing = useStore(ideaDetailGroupClosing)

    useEffect(() => {
        // IdeaDetailGroup が開いていない状態で ideas が更新されたとき、ideas を ideaArrayにセットし直す
        if (!isIdeaDetailGroupOpened) {
            setIdeaArray(ideas)
        }
    }, [ideas])

    useEffect(() => {
        // IdeaDetailGroupを閉じたときに ideas を ideaArrayにセットし直す
        if (isIdeaDetailGroupClosing) {
            setIdeaArray(ideas)
            ideaDetailGroupClosing.set(false)
        }
    }, [isIdeaDetailGroupClosing])

    function handleSetInput() {
        setInput(keywords)
    }

    function sortIdeas(idea_id: number, pinned: boolean, s3_url: string) {
        const sortedIdeas = useSortIdeas(ideas, idea_id, pinned, s3_url)
        setIdeaArray(sortedIdeas)
        updateIdeas(id, sortedIdeas)
    }

    function startGenerate(idea_id: number, is_generating: boolean) {
        // idea_id で指定したアイデアの is_generating を切り替える
        const updateIdea = ideaArray.map((idea) =>
            idea.id === idea_id
                ? { ...idea, is_generating: is_generating }
                : idea
        )
        updateIdeas(id, updateIdea)
    }

    // flipKey をリストの順序や状態に依存する値にすることで、順序変更時にアニメーションが発生する
    const flipKey = ideaArray
        .map(
            (idea) =>
                `idea_${idea.id}_${idea.hierarchy ? idea.hierarchy.toString() : '0'}_${idea.pinned}`
        )
        .join(',')

    //新規作成時、生成が終わるまでスケルトンスクリーンを表示する。
    useEffect(() => {
        //仮想のロード時間
        setTimeout(() => {
            setStart(false)
        }, 3000)
    }, [])

    return (
        <div className="IdeaGroup" ref={IdeaGroupRef}>
            <div className="control">
                <div className="keywords">
                    <ul className="list">
                        {keywords.length === 0 && (
                            <li className="none">{t('idea.group.none')}</li>
                        )}
                        {keywords.map((keyword, index) => (
                            <li key={index}>{keyword}</li>
                        ))}
                    </ul>
                    <div data-ignore-click-outside>
                        <Btn
                            size="sm-icon"
                            label={t('idea.group.useKeywords')}
                            onClick={handleSetInput}
                            color="transparent"
                        />
                    </div>
                </div>
            </div>
            {start && (
                <div className="ideas">
                    {Array.from({ length: 5 }).map((_, index) => (
                        <IdeaSkeleton key={index} type="generating" />
                    ))}
                </div>
            )}
            {!start && (
                <Flipper className="ideas" flipKey={flipKey}>
                    {filteredItems.map((idea) => (
                        <Flipped key={idea.id} flipId={idea.id}>
                            {idea.isNew ? (
                                <IdeaSkeleton type="generating" />
                            ) : (
                                <Idea
                                    {...idea}
                                    theme_id={theme_id}
                                    group_id={id}
                                    onUpdate={sortIdeas}
                                    onStartGenerate={startGenerate}
                                />
                            )}
                        </Flipped>
                    ))}
                    {filteredItems.length === 0 && (
                        <div className="ideas empty">
                            <IdeaSkeleton type="empty" />
                            <div className="message">
                                {t('idea.group.noContent')}
                            </div>
                        </div>
                    )}
                </Flipper>
            )}
        </div>
    )
}

export default ideaGroup
