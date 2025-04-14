import React, { useRef, useEffect } from 'react'
import type { MessageType } from '../../types/Message.type.ts'
import DummyPersonaImage from '@assets/images/placeholder/person1.webp'
import LoadingDotShape from 'flash-mock/src/components/shapes/LoadingDotsShape.tsx'

type ChatBalloonPersonaProps = {
    message: MessageType
}

const ChatBalloonPersona: React.FC<ChatBalloonPersonaProps> = ({ message }) => {
    const balloonRef = useRef<HTMLDivElement>(null)

    // 生成中状態から本文に切り替わる際にアニメーションを実行する
    useEffect(() => {
        if (!message.generating && balloonRef.current) {
            // アニメーション用のクラスを追加
            balloonRef.current.classList.add('balloon-appear')
            const handleAnimationEnd = () => {
                balloonRef.current?.classList.remove('balloon-appear')
            }
            balloonRef.current.addEventListener(
                'animationend',
                handleAnimationEnd
            )
            return () => {
                balloonRef.current?.removeEventListener(
                    'animationend',
                    handleAnimationEnd
                )
            }
        }
    }, [message.generating])

    return (
        <div className="chat chat--persona">
            <div className="thumbnail">
                <img
                    loading="lazy"
                    src={DummyPersonaImage.src}
                    width={DummyPersonaImage.width}
                    height={DummyPersonaImage.height}
                    alt=""
                />
            </div>
            <div className="balloon">
                <div
                    ref={balloonRef}
                    className={`ChatBalloon ChatBalloon--persona ${message.generating ? 'ChatBalloon--generating' : ''}`}
                >
                    {/* モック用 ダミーの会話本文要素 */}
                    {message.dummyContentId === 'generating' && (
                        <div className="dot">
                            <LoadingDotShape />
                        </div>
                    )}
                    {message.dummyContentId === 'sample1' && (
                        <div className="prose">
                            <p>
                                そうなんですね。敏感肌向けだと安心感がありますね。
                                <br />
                                私も頭皮が乾燥しやすいので、そういうの気になります。
                            </p>
                            <p>特に気にするのは、次の2点です。</p>
                            <h2>頭皮に優しいかどうか</h2>
                            <ul>
                                <li>
                                    頭皮が乾燥しやすいので、
                                    <strong>刺激が少ないもの</strong>
                                    を選ぶようにしています。
                                </li>
                                <li>
                                    以前、合わないシャンプーでかゆみが出たことがあるので、成分表もチェックすることが多いです。
                                </li>
                            </ul>
                            <h2>香りの強さ（強すぎるのは苦手）</h2>
                            <ol>
                                <li>
                                    自然な香りならいいのですが、強い香料はちょっと苦手です。
                                </li>
                                <li>
                                    香りがきつすぎると、途中で使うのをやめてしまうこともあります。
                                </li>
                                <li>
                                    リラックスできる柑橘系やラベンダー系の香りが好みです。
                                </li>
                            </ol>
                        </div>
                    )}
                    {message.dummyContentId === 'sample2' && (
                        <div className="prose">
                            <p>
                                「白を基調にしたデザインはいいと思います！
                                <br />
                                個人的には、次のようなデザインが好みですね。
                            </p>
                            <p>
                                🎨{' '}
                                <strong>シンプルで清潔感があるデザイン</strong>
                                <br />
                                🎨{' '}
                                <strong>
                                    ゴチャゴチャしていない、ミニマルな印象
                                </strong>
                                <br />
                                🎨{' '}
                                <strong>
                                    ボトルが持ちやすく、詰め替えしやすい設計
                                </strong>
                            </p>
                            <p>
                                シンプルだけど、ちょっと高級感があるデザインだと手に取りやすいかも。」
                            </p>
                        </div>
                    )}
                    {message.dummyContentId === 'sample3' && (
                        <div className="prose">
                            <p>
                                ドラッグストアやオンラインで手に入りやすいと嬉しいです。
                            </p>
                            <hr />
                            <h2>✅ まとめ：Bさんの意見</h2>
                            <h3>📌 こだわるポイント</h3>
                            <p>
                                敏感肌向けなのは安心できる
                                <br />
                                柑橘系の香りが好み（無香料は少し物足りない）
                                <br />
                                パサつきが気になるので、しっとりまとまると嬉しい
                            </p>
                            <h3>📌 デザインに求めるもの</h3>
                            <p>
                                清潔感のあるシンプルなデザイン
                                <br />
                                高級感が少しあると良い
                                <br />
                                持ちやすく詰め替えしやすいボトル
                            </p>
                            <h3>📌 購入の決め手</h3>
                            <p>
                                価格が手頃であること
                                <br />
                                買いやすい販売チャネル（ドラッグストア・オンライン）
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

export default ChatBalloonPersona
