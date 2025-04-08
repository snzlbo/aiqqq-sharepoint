import { useEffect, useRef, useState, useMemo } from 'react'
import { Flipper, Flipped } from 'react-flip-toolkit'
import { filterStatus } from '@store/store.ts'
import { useStore } from '@nanostores/react'
import { gsap } from 'gsap'
import { ScrollToPlugin } from 'gsap/ScrollToPlugin'
gsap.registerPlugin(ScrollToPlugin)
import { type IdeaGroupType, type IdeaType } from '../types/idea.types.ts'
import Btn from 'package/mock-components/Btn'
import Idea from '@components/Idea'
import IdeaSkeleton from '@components/IdeaSkeleton'

const ideaGroup = ({
    id,
    keywords,
    isNew,
    ideas,
    setInput = (keyword: string[]) => {},
}: IdeaGroupType) => {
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

    function handleSetInput() {
        setInput(keywords)
    }

    function sortIdeas(id: number, pinned: boolean, s3_url: string) {
        setIdeaArray((prevItems: IdeaType[]) => {
            // 更新対象のアイテムに対して新しい hierarchy を計算
            // hierarchy:0 ... s3_urlが空ではなくpinnedがtrue（最優先）
            // hierarchy:1 ... s3_urlが空ではなくpinnedがfalse
            // hierarchy:2 ... s3_urlが空でpinnedがtrue
            // hierarchy:3 ... s3_urlが空でpinnedがfalse
            const newHierarchy =
                s3_url.trim() !== '' ? (pinned ? 0 : 1) : pinned ? 2 : 3

            // 更新対象以外のアイテムはそのまま返す
            const updatedItems = prevItems.map((idea: IdeaType) => {
                if (idea.id === id) {
                    let newOrder = idea.order // 現在のorderを初期値とする

                    // ヒエラルキーが変更されている場合
                    if (idea.hierarchy !== newHierarchy) {
                        if (newHierarchy > idea.hierarchy) {
                            // 降格の場合（ヒエラルキー値が大きくなる場合）
                            // 降格先グループ内の最小の order を取得し、それより前に配置する
                            const minOrder = prevItems
                                .filter((item) => {
                                    const currentHierarchy =
                                        item.s3_url.trim() !== ''
                                            ? item.pinned
                                                ? 0
                                                : 1
                                            : item.pinned
                                              ? 2
                                              : 3
                                    return (
                                        item.id !== id &&
                                        currentHierarchy === newHierarchy
                                    )
                                })
                                .reduce(
                                    (acc, item) =>
                                        Math.min(acc, item.order ?? Infinity),
                                    Infinity
                                )
                            newOrder = minOrder === Infinity ? 0 : minOrder - 1
                        } else if (newHierarchy < idea.hierarchy) {
                            // 昇格の場合（ヒエラルキー値が小さくなる場合）
                            // 昇格先グループ内の最大の order を取得し、その末尾に配置する
                            const maxOrder = prevItems
                                .filter((item) => {
                                    const currentHierarchy =
                                        item.s3_url.trim() !== ''
                                            ? item.pinned
                                                ? 0
                                                : 1
                                            : item.pinned
                                              ? 2
                                              : 3
                                    return (
                                        item.id !== id &&
                                        currentHierarchy === newHierarchy
                                    )
                                })
                                .reduce(
                                    (acc, item) =>
                                        Math.max(acc, item.order ?? -Infinity),
                                    -Infinity
                                )
                            newOrder = maxOrder === -Infinity ? 0 : maxOrder + 1
                        }
                    }
                    return {
                        ...idea,
                        pinned: pinned,
                        s3_url: s3_url,
                        loaded: true,
                        hierarchy: newHierarchy,
                        order: newOrder,
                    }
                } else {
                    return {
                        ...idea,
                        loaded: true,
                    }
                }
            })

            // ソート順は、① hierarchy（昇順）、② order（昇順）、③id（昇順）
            updatedItems.sort((a, b) => {
                if (a.hierarchy !== b.hierarchy) {
                    return a.hierarchy - b.hierarchy
                }
                if ((a.order ?? 0) !== (b.order ?? 0)) {
                    return (a.order ?? 0) - (b.order ?? 0)
                }
                return a.id - b.id
            })

            console.log(updatedItems)
            return updatedItems
        })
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
                            <li className="none">なし</li>
                        )}
                        {keywords.map((keyword, index) => (
                            <li key={index}>{keyword}</li>
                        ))}
                    </ul>
                    <div data-ignore-click-outside>
                        <Btn
                            size="sm-icon"
                            label="この条件を入力"
                            onClick={handleSetInput}
                            color="transparent"
                        />
                    </div>
                </div>
            </div>
            {!start && (
                <Flipper className="ideas" flipKey={flipKey}>
                    {filteredItems.map((idea) => (
                        <Flipped key={idea.id} flipId={idea.id}>
                            <Idea {...idea} onUpdate={sortIdeas} />
                        </Flipped>
                    ))}
                    {filteredItems.length === 0 && (
                        <div className="ideas empty">
                            <IdeaSkeleton type="empty" />
                            <div className="message">
                                該当するアイディアがありません。
                            </div>
                        </div>
                    )}
                </Flipper>
            )}
            {start && (
                <div className="ideas">
                    {Array.from({ length: 5 }).map((_, index) => (
                        <IdeaSkeleton type="generating" />
                    ))}
                </div>
            )}
        </div>
    )
}

export default ideaGroup
