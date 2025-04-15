import React, { useState } from 'react'
import LargeModal from 'package/mock-components/LargeModal.tsx'
import AutoResizingTextarea from '@components/ui/AutoResizingTextarea.tsx'
import Btn from 'package/mock-components/Btn.tsx'

interface ExpertExtractPromptSettingProps {
    isOpened: boolean
    setIsOpened: (isOpened: boolean) => void
}
const ExpertExtractPromptSettingModal = ({
    isOpened,
    setIsOpened,
}: ExpertExtractPromptSettingProps) => {
    const defaultPrompt =
        'ここに描かれているのは、ある共通の特徴をもつ人物の調査結果です。この人物の特徴を箇条書きで全て抽出してください。'
    const defaultFormat =
        '以下に与える特徴をもった人物について、以下のフォーマットでこの人物の特徴を記載してください。与えられていない情報は、他の情報から類推して自然なものを作成して記載してください。リアリティを大事にし、欠点や悩みやギャップも存在する人物像にしてください。\n\n# 出力フォーマット\n\n## 基本情報\n\n- 名前(田中太郎、山田花子などテンプレートすぎる名前は避けた上でランダムに作成)\n- 性別\n- 年齢\n- 職業\n- 年収\n- 在住地域（市町村）\n- 結婚有無\n- 家族構成\n- 生活家族構成\n- 趣味\n\n## 詳細な人格\n\n### ビッグファイブ特性スコア: 各項目を0-100でスコアリングし、傾向を説明してください。\n\n - 開放性: - 高い: 新しいものやアイディアを生み出すことを好む、想像力豊かで革新的 - 低い: 物事を決められた通りに進めることを好む、保守的で慎重\n- 誠実性 - 高い: 責任感の強さから、目的のために自身をコントロールすることができ、達成力も高い、こだわりの強い人や完璧主義が多い - 低い: 計画性というよりは、感情的で直感的に行動する、気の向いたものは迅速に行動できる\n- 外向性 - 高い: 大人数との関わり合いを好み、押しが強く、リスクやスリルを好む - 低い: 比較的に一人の時間を好み、思慮深く、考えて行動する\n- 協調性 - 高い: 協力的で他人に親切、争いや対立を避ける - 低い: 周囲の人に全く関心がない、他人の気持ちを理解できるが重要だと感じない\n - 神経症傾向 - 高い: 緊張や不安、ストレスの多い環境や状況に身を置くと、精神や身体の健康にも影響が出る - 低い: 感情が安定していて、悩むことやストレスを感じることが少ない\n\n### 価値観と信念: 最も重視する価値、重視しない価値それぞれのTOP3を選択してください。（説明も省略せずに記載してください。）\n\n1. 自己主導：独立した思考と行動、創造性、探求を重視する。'
    const [prompt, setPrompt] = useState(defaultPrompt)
    const [format, setFormat] = useState(defaultFormat)

    return (
        <div>
            {isOpened && (
                <LargeModal
                    title="高度な抽出の設定"
                    children={(handleLargeModalClose) => (
                        <div className="ModalProps--promptFieldGroup">
                            <p>
                                アップロードされたファイルからの抽出の仕方を設定できます。
                            </p>
                            <p className="prompt-label">抽出用のプロンプト</p>
                            <div className="ModalProps--promptField">
                                <AutoResizingTextarea
                                    value={prompt}
                                    onChange={(e) => {
                                        setPrompt(e.target.value)
                                    }}
                                    minHeight={0}
                                    maxHeight={3000}
                                    singleLine={false}
                                    modifier={'Textarea'}
                                />
                                {prompt !== defaultPrompt && (
                                    <div className="reset">
                                        <Btn
                                            size="sm"
                                            label="デフォルトプロンプトに戻す"
                                            color="secondly"
                                            border="gray"
                                            onClick={() => {
                                                setPrompt(defaultPrompt)
                                            }}
                                        />
                                    </div>
                                )}
                            </div>
                            <p className="prompt-label">抽出用のプロンプト</p>
                            <div className="ModalProps--promptField">
                                <AutoResizingTextarea
                                    value={format}
                                    onChange={(e) => {
                                        setFormat(e.target.value)
                                    }}
                                    minHeight={400}
                                    maxHeight={3000}
                                    singleLine={false}
                                    modifier={'Textarea'}
                                />
                                {format !== defaultFormat && (
                                    <div className="reset">
                                        <Btn
                                            size="sm"
                                            label="デフォルフォーマットに戻す"
                                            color="secondly"
                                            border="gray"
                                            onClick={() => {
                                                setFormat(defaultFormat)
                                            }}
                                        />
                                    </div>
                                )}
                            </div>
                            <div className="control">
                                <div className="buttons">
                                    <Btn
                                        label="キャンセル"
                                        color="secondly"
                                        border="gray"
                                        onClick={handleLargeModalClose}
                                    />
                                    <Btn
                                        label="保存"
                                        onClick={handleLargeModalClose}
                                    />
                                </div>
                            </div>
                        </div>
                    )}
                    onModalClose={() => setIsOpened(false)}
                />
            )}
        </div>
    )
}

export default ExpertExtractPromptSettingModal
