import { useStore } from '@nanostores/react'
import useAnimationClose from 'package/hooks/useAnimationClose'
import {
    homePositionShift,
    homeOpened,
    settingOpened,
    faqOpened,
} from '@store/store.ts'
import React, { useRef } from 'react'
import LargeCrossShape from 'package/mock-components/shapes/LargeCrossShape'
import ArrowShape from 'package/mock-components/shapes/ArrowShape'
import AnchorScrollLink from 'package/mock-components/AnchorScrollLink'
import Faq from 'package/mock-components/Faq'
import { useCrossFadeOutSetting } from 'package/hooks/useCrossFadeOutSetting.ts'

const faqScreen = () => {
    const faqRef = useRef<HTMLDivElement>(null)
    const isFaqOpened = useStore(faqOpened)

    const onBeforeClose = () => {
        useCrossFadeOutSetting(faqRef, homePositionShift)
        window.scrollTo(0, 0)
    }

    const onClose = () => {
        faqOpened.set(false)
    }

    const { isCloseAnimating, handleClose, handleAnimationEnd } =
        useAnimationClose(onBeforeClose, onClose)

    const handleFaqClose = (dist: 'setting' | 'home') => {
        switch (dist) {
            case 'setting':
                settingOpened.set(true)
                break
            default:
                homeOpened.set(true)
                break
        }
        handleClose()
    }

    return (
        <div>
            {isFaqOpened && (
                <div
                    ref={faqRef}
                    className={`SettingScreen ${isCloseAnimating ? 'SettingScreen--close' : 'SettingScreen--open'} scroll-gutter`}
                    onAnimationEnd={handleAnimationEnd}
                >
                    <div className="inner">
                        <div className="grid gap-16">
                            <div className="SettingScreenProps--faq">
                                <div className="head">
                                    <h2 className="title">FAQ</h2>
                                    <div className="SettingScreenProps--anchors">
                                        <AnchorScrollLink
                                            label="AIQQQ FLASHについて"
                                            target="#FAQ1"
                                            offset={76}
                                        />
                                        <AnchorScrollLink
                                            label="生成アイディアについて"
                                            target="#FAQ2"
                                            offset={76}
                                        />
                                        <AnchorScrollLink
                                            label="エキスパートモードについて"
                                            target="#FAQ3"
                                            offset={76}
                                        />
                                        <AnchorScrollLink
                                            label="セキュリティについて"
                                            target="#FAQ4"
                                            offset={76}
                                        />
                                        <AnchorScrollLink
                                            label="トラブル対応について"
                                            target="#FAQ5"
                                            offset={76}
                                        />
                                    </div>
                                </div>
                                <div className="list">
                                    <div id="FAQ1" className="group">
                                        <h3 className="SettingScreenProps--heading">
                                            AIQQQ FLASHについて
                                        </h3>
                                        <Faq
                                            question={
                                                <div>
                                                    AIQQQ
                                                    FLASHとはどのようなサービスですか？
                                                </div>
                                            }
                                            answer={
                                                <div className="content">
                                                    <p>
                                                        AIQQQ FLASH（アイキュー
                                                        フラッシュ）は、ユーザーがテーマを入力し、任意でキーワードを設定することで、アイディアを生成することができるAIサービスです。アイディアは画像の追加生成や、パワーポイント形式で出力することが可能です。
                                                    </p>
                                                </div>
                                            }
                                        />
                                        <Faq
                                            question={
                                                <div>
                                                    利用料金やプランはどのようになっていますか？
                                                </div>
                                            }
                                            answer={
                                                <div className="content">
                                                    <p>
                                                        現時点では、無料でご利用いただけるプラン（ベータ版）のみです。
                                                    </p>
                                                </div>
                                            }
                                        />
                                        <Faq
                                            question={
                                                <div>
                                                    サービスの利用環境に制限はありますか？
                                                </div>
                                            }
                                            answer={
                                                <div className="content">
                                                    <p>
                                                        AIQQQ
                                                        FLASHは、最新のウェブブラウザ上で動作するウェブアプリケーションです。推奨ブラウザ（Chrome、Firefox、Safari、Edgeなど）の最新版をご利用いただくことで、最適なパフォーマンスが得られます。
                                                    </p>
                                                </div>
                                            }
                                        />
                                        <Faq
                                            question={
                                                <div>
                                                    将来的な機能追加やアップデートは予定されていますか？
                                                </div>
                                            }
                                            answer={
                                                <div className="content">
                                                    <p>
                                                        はい、ユーザーのフィードバックをもとに、今後もサービスの改善・機能追加を予定しております。
                                                    </p>
                                                </div>
                                            }
                                        />
                                        <Faq
                                            question={
                                                <div>
                                                    サービスを使わなくなったのでアカウントを削除したいです。
                                                </div>
                                            }
                                            answer={
                                                <div className="content">
                                                    <p>
                                                        AIQQQ
                                                        FLASHは電通管理のMicrosoft
                                                        Sharepoint上で動作しており、アカウントはESQアカウントを用いています。そのため、AIQQQ
                                                        TALKにはアカウント削除という概念がありません。生成したペルソナおよびトークの一括削除は設定画面から行えます。
                                                    </p>
                                                </div>
                                            }
                                        />
                                    </div>
                                    <div id="FAQ2" className="group">
                                        <h3 className="SettingScreenProps--heading">
                                            生成アイディアについて
                                        </h3>
                                        <Faq
                                            question={
                                                <div>
                                                    どのようにアイディアが生成されるのですか？
                                                </div>
                                            }
                                            answer={
                                                <div className="content">
                                                    <p>
                                                        ユーザーが入力したテーマに対して、設定したキーワードを掛け合わせることで、AIが自動的にアイディアを生成します。短時間にさまざまな視点からアイディアを生成することが可能です。
                                                    </p>
                                                </div>
                                            }
                                        />
                                        <Faq
                                            question={
                                                <div>
                                                    生成されたアイディアはどのように保存されますか？
                                                </div>
                                            }
                                            answer={
                                                <div className="content">
                                                    <p>
                                                        生成されたアイディアのデータは、お使いのパソコン上でのみ閲覧可能な形で提供されます。また、ブラウザのキャッシュが消えるとともにデータも消去されるため、重要なデータは都度ダウンロードして保存いただくことを推奨しています。
                                                    </p>
                                                </div>
                                            }
                                        />
                                        <Faq
                                            question={
                                                <div>
                                                    ダウンロードの方法はどのようになりますか？
                                                </div>
                                            }
                                            answer={
                                                <div className="content">
                                                    <p>
                                                        アイディア上部にある「パワーポイント出力」ボタンをクリックすることで、パワーポイントファイルとして保存できます。
                                                    </p>
                                                </div>
                                            }
                                        />
                                    </div>
                                    <div id="FAQ3" className="group">
                                        <h3 className="SettingScreenProps--heading">
                                            エキスパートモードについて
                                        </h3>
                                        <Faq
                                            question={
                                                <div>
                                                    エキスパートモードとは何ですか？
                                                </div>
                                            }
                                            answer={
                                                <div className="content">
                                                    <p>
                                                        エキスパートモードとは、アイディア・画像生成プロンプトの書き換えが可能になるモードです。ご自身でプロンプトを書き換えたい方はエキスパートモードをONにしてご利用ください。エキスパートモードの利用にはパスワードが必要です。パスワードは以下の事務局に、あなたの所属、お名前を記載の上、利用用途を簡潔に記載の上メールをお送りください。
                                                    </p>
                                                    <p>
                                                        <a
                                                            href="mailto:"
                                                            className="TextLink"
                                                        >
                                                            sample@sample.com
                                                        </a>
                                                    </p>
                                                </div>
                                            }
                                        />
                                        <Faq
                                            question={
                                                <div>
                                                    エキスパートモードで書き換えたプロンプトは元に戻せますか？
                                                </div>
                                            }
                                            answer={
                                                <div className="content">
                                                    <p>
                                                        はい、「アイディアプロンプトをチューニングする」「画像プロンプトをチューニングする」画面でいつでもデフォルトのプロンプトに戻せます。
                                                    </p>
                                                </div>
                                            }
                                        />
                                    </div>
                                    <div id="FAQ4" className="group">
                                        <h3 className="SettingScreenProps--heading">
                                            セキュリティについて
                                        </h3>
                                        <Faq
                                            question={
                                                <div>
                                                    データのセキュリティ対策はどのようになっていますか？
                                                </div>
                                            }
                                            answer={
                                                <div className="content">
                                                    <p>
                                                        AIQQQ
                                                        FLASHでは、生成されたアイディア・画像が外部に漏れることのないよう、セキュリティ対策を徹底しています。電通管理のMicrosoft
                                                        Sharepoint上で動作しています。また、データはお使いのパソコン上でのみ閲覧可能となっており、ブラウザのキャッシュが消去されると同時にデータも削除される仕様です。
                                                    </p>
                                                </div>
                                            }
                                        />
                                        <Faq
                                            question={
                                                <div>
                                                    入力する情報についての注意点はありますか？
                                                </div>
                                            }
                                            answer={
                                                <div className="content">
                                                    <p>
                                                        セキュリティとプライバシーの観点から、未発表の商品情報や個人を特定できる情報（機密情報、個人情報など）の入力はご遠慮いただくようお願いいたします。公開可能な情報にとどめていただくことで、リスクを回避できます。
                                                    </p>
                                                </div>
                                            }
                                        />
                                    </div>
                                    <div id="FAQ5" className="group">
                                        <h3 className="SettingScreenProps--heading">
                                            トラブル対応について
                                        </h3>
                                        <Faq
                                            question={
                                                <div>
                                                    何かトラブルが発生した場合のサポートはどのようになっていますか？
                                                </div>
                                            }
                                            answer={
                                                <div className="content">
                                                    <p>
                                                        ご利用中に不具合やご不明点がございましたら、FAQページや
                                                        <a
                                                            href="#"
                                                            className="TextLink"
                                                            target="_blank"
                                                            rel="noopener"
                                                        >
                                                            お問い合わせメール
                                                        </a>
                                                        をご利用ください。
                                                    </p>
                                                </div>
                                            }
                                        />
                                        <Faq
                                            question={
                                                <div>
                                                    何もしていないのに生成したアイディアが消えました。
                                                </div>
                                            }
                                            answer={
                                                <div className="content">
                                                    <p>
                                                        AIQQQ
                                                        FLASH上のデータはお使いのパソコン上でのみ閲覧可能となっており、ブラウザのキャッシュが消去されると同時にデータも削除される仕様です。キャッシュの削除が行われた可能性があります。
                                                    </p>
                                                </div>
                                            }
                                        />
                                        <Faq
                                            question={
                                                <div>
                                                    一度削除したアイディアを元に戻せますか？
                                                </div>
                                            }
                                            answer={
                                                <div className="content">
                                                    <p>
                                                        いいえ。一度削除したアイディアは復元できませんので、重要なデータは都度ダウンロードして保存いただくことを推奨しています。
                                                    </p>
                                                </div>
                                            }
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <button
                            className="IconBtn back"
                            onClick={() => handleFaqClose('setting')}
                        >
                            <ArrowShape />
                        </button>

                        <button
                            className="IconBtn close"
                            onClick={() => handleFaqClose('home')}
                        >
                            <LargeCrossShape />
                        </button>
                    </div>
                </div>
            )}
        </div>
    )
}

export default faqScreen
