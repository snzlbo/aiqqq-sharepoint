import { useStore } from '@nanostores/react'
import useAnimationClose from 'package/hooks/useAnimationClose'
import {
    BackfaceScrollingDisabled,
    personaDetailOpened,
    bottomAppBarOpened,
} from '@store/store.ts'
import Btn from 'package/mock-components/Btn'

const PersonaDetail = () => {
    const isPersonaDetailOpened = useStore(personaDetailOpened)

    const onBeforeClose = () => {
        BackfaceScrollingDisabled.set(false)
    }

    const onClose = () => {
        personaDetailOpened.set(!personaDetailOpened)
        bottomAppBarOpened.set(true)
    }

    const { isCloseAnimating, handleClose, handleAnimationEnd } =
        useAnimationClose(onBeforeClose, onClose)

    return (
        <div>
            {isPersonaDetailOpened && (
                <section
                    className={`Modal ${isCloseAnimating ? 'Modal--close' : 'Modal--open'}`}
                    onAnimationEnd={handleAnimationEnd}
                >
                    <button className="overlay" onClick={handleClose}></button>
                    <div className="content content--lg content--bottom-fix">
                        <div className="PersonaDetail">
                            <div className="header">
                                <div>（仮デザイン）ペルソナ詳細</div>
                                <Btn
                                    label="CLOSE"
                                    onClick={handleClose}
                                    color="primary"
                                />
                            </div>
                            <div className="profile">プロフィール</div>
                            <div className="detail">
                                <div className="grid gap-6 text-sm">
                                    <p>ペルソナ説明文章</p>
                                    <p>
                                        ## 基本情報
                                        <br />
                                        <br />
                                        - 性別
                                        <br />
                                        - 年齢
                                        <br />
                                        - 職業
                                        <br />
                                        - 年収
                                        <br />
                                        - 在住地域（市町村）
                                        <br />
                                        - 結婚有無
                                        <br />
                                        - 家族構成
                                        <br />
                                        - 生活家族構成
                                        <br />
                                        - 趣味
                                        <br />
                                        <br />
                                        ## 詳細な人格
                                        <br />
                                        <br />
                                        ### ビッグファイブ特性スコア:
                                        各項目を0-100でスコアリング
                                        <br />
                                        <br />
                                        - 開放性:
                                        <br />
                                        - 誠実性
                                        <br />
                                        - 外向性
                                        <br />
                                        - 協調性
                                        <br />
                                        - 神経症傾向
                                        <br />
                                        <br />
                                        ### 価値観と信念:
                                        最も重視する価値、重視しない価値それぞれのTOP3を選択してください。
                                        <br />
                                        <br />
                                        1.
                                        自己主導：独立した思考と行動、創造性、探求を重視する。
                                        <br />
                                        2.
                                        刺激：興奮、新規性、人生における挑戦を求める。
                                        <br />
                                        3.
                                        快楽主義：自己の喜びや感覚的な満足を追求する。
                                        <br />
                                        4.
                                        達成：個人的な成功を通じて社会的な基準に従って能力を示すことを重視する。
                                        <br />
                                        5.
                                        権力：社会的地位とステータス、人やリソースの支配や制御を重視する。
                                        <br />
                                        6.
                                        安全：社会、関係、自己の安全性、調和、安定を重視する。
                                        <br />
                                        7.
                                        同調：社会的期待や規範に反する行動、傾向、衝動の抑制を重視する。
                                        <br />
                                        8.
                                        伝統：文化や宗教によって提供される習慣や考えの尊重、受容、関与を重
                                    </p>
                                </div>
                            </div>
                            <div className="control">
                                <Btn label="トークする" color="primary" />
                                <Btn
                                    label="編集"
                                    color="secondly"
                                    border="gray"
                                />
                                <Btn
                                    label="複製"
                                    color="secondly"
                                    border="gray"
                                />
                                <Btn
                                    label="削除"
                                    color="secondly"
                                    border="gray"
                                />
                            </div>
                        </div>
                    </div>
                </section>
            )}
        </div>
    )
}

export default PersonaDetail
