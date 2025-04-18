import type { IdeaType } from '../types/idea.types.ts'

export function useSortIdeas(
    prevItems: IdeaType[],
    idea_id: number,
    pinned: boolean,
    s3_url: string
) {
    // 更新対象のアイテムに対して新しい hierarchy を計算
    // hierarchy:0 ... s3_urlが空ではなくpinnedがtrue（最優先）
    // hierarchy:1 ... s3_urlが空ではなくpinnedがfalse
    // hierarchy:2 ... s3_urlが空でpinnedがtrue
    // hierarchy:3 ... s3_urlが空でpinnedがfalse
    const newHierarchy =
        s3_url.trim() !== '' ? (pinned ? 0 : 1) : pinned ? 2 : 3

    // 更新対象以外のアイテムはそのまま返す
    const updatedItems = prevItems.map((idea: IdeaType) => {
        if (idea.id === idea_id) {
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
                                item.id !== idea_id &&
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
                                item.id !== idea_id &&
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

    return updatedItems
}
