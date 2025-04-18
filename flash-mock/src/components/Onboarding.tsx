import React, { useLayoutEffect, useRef, useState } from 'react'
import {
    BackfaceScrollingDisabled,
    onboardingOpened,
    showOptionalOnboarding,
} from '@store/store.ts'
import OnboardingSlide from 'package/mock-components/OnboardingSlide'
import useAnimationClose from 'package/hooks/useAnimationClose.ts'
import onboardingLogo from '@assets/images/onboarding/onboarding-logo.webp'
import onboardingSlide1 from '@assets/images/onboarding/onboarding-slide_1.webp'
import onboardingSlide2 from '@assets/images/onboarding/onboarding-slide_2.webp'
import CautionShape from 'package/mock-components/shapes/CautionShape'
import CrossShape from 'package/mock-components/shapes/CrossShape'

interface OnboardingProps {}
const Onboarding = ({}: OnboardingProps) => {
    const slidesRef = useRef<HTMLDivElement>(null)
    const [currentSlideNumber, setCurrentSlideNumber] = useState(0)
    const [totalSlides, setTotalSlides] = useState(-1)
    const [isRequireSlideOpened, setIsRequireSlideOpened] = useState(false)

    useLayoutEffect(() => {
        if (!showOptionalOnboarding.get()) {
            setIsRequireSlideOpened(true)
            return
        }

        if (slidesRef.current) setTotalSlides(slidesRef.current.children.length)
    }, [])

    const onBeforeClose = () => {
        BackfaceScrollingDisabled.set(false)
    }

    const onClose = () => {
        onboardingOpened.set(false)
    }

    const { isCloseAnimating, handleClose, handleAnimationEnd } =
        useAnimationClose(onBeforeClose, onClose)

    const touchOverlay = () => {
        // 最後のスライドを表示しているときは isRequireSlideOpened を true にする
        if (!isRequireSlideOpened && currentSlideNumber === totalSlides - 1) {
            setIsRequireSlideOpened(true)
            return
        }

        // 必須のスライドを表示しているときはオンボーディングを閉じる。
        if (isRequireSlideOpened) {
            handleClose()
            return
        }

        // それ以外の場合は currentSlideNumber を 1 加算する
        setCurrentSlideNumber((prev) => prev + 1)
    }

    return (
        <div
            className={`Modal Modal--onboarding ${isCloseAnimating ? 'Modal--close' : ''}`}
            onAnimationEnd={handleAnimationEnd}
        >
            <div className="inner">
                <button className="overlay" onClick={touchOverlay}></button>
                <div className="Onboarding">
                    {showOptionalOnboarding.get() && (
                        <div className="optional" ref={slidesRef}>
                            <div className="slide">
                                <OnboardingSlide
                                    isOpen={
                                        !isRequireSlideOpened &&
                                        currentSlideNumber === 0
                                    }
                                    children={
                                        <div className="initial-slide">
                                            <div className="logo">
                                                <img
                                                    src={onboardingLogo.src}
                                                    width={onboardingLogo.width}
                                                    height={
                                                        onboardingLogo.height
                                                    }
                                                    alt=""
                                                />
                                            </div>
                                            <div className="texts">
                                                <div className="heading">
                                                    ようこそ
                                                </div>
                                                <p>
                                                    「AIQQQ FLASH（アイキュー
                                                    フラッシュ）」は、
                                                    <br />
                                                    電通の社会課題・生活者インサイトなどのデータと、
                                                    <br />
                                                    電通クリエイターの創造的思考法を落とし込んだ、
                                                    <br />
                                                    アイディア生成AIシステムです。
                                                </p>
                                            </div>
                                        </div>
                                    }
                                    goNext={() => setCurrentSlideNumber(1)}
                                    slideNumber={0}
                                    totalSlides={totalSlides}
                                />
                            </div>
                            <div className="slide">
                                <OnboardingSlide
                                    isOpen={
                                        !isRequireSlideOpened &&
                                        currentSlideNumber === 1
                                    }
                                    children={
                                        <div className="image-slide">
                                            <div className="visual">
                                                <img
                                                    src={onboardingSlide1.src}
                                                    width={
                                                        onboardingSlide1.width
                                                    }
                                                    height={
                                                        onboardingSlide1.height
                                                    }
                                                    alt=""
                                                />
                                            </div>
                                            <div className="texts">
                                                <p>
                                                    テーマやキーワードを入力するだけで、
                                                    <br />
                                                    瞬時にアイディアを創出・拡張させたり、
                                                    <br />
                                                    方向性を絞り込んだりできます。
                                                </p>
                                            </div>
                                        </div>
                                    }
                                    goPrev={() => setCurrentSlideNumber(0)}
                                    goNext={() => setCurrentSlideNumber(2)}
                                    slideNumber={1}
                                    totalSlides={totalSlides}
                                />
                            </div>
                            <div className="slide">
                                <OnboardingSlide
                                    isOpen={
                                        !isRequireSlideOpened &&
                                        currentSlideNumber === 2
                                    }
                                    children={
                                        <div className="image-slide">
                                            <div className="visual">
                                                <img
                                                    src={onboardingSlide2.src}
                                                    width={
                                                        onboardingSlide2.width
                                                    }
                                                    height={
                                                        onboardingSlide2.height
                                                    }
                                                    alt=""
                                                />
                                            </div>
                                            <div className="texts">
                                                <p>
                                                    電通クリエイターのノウハウが詰まったAIで、
                                                    <br />
                                                    ブレストやアイディア発想にお役立てください。
                                                    <br />
                                                    ブックマークやダウンロードも可能です。
                                                </p>
                                            </div>
                                        </div>
                                    }
                                    goPrev={() => setCurrentSlideNumber(1)}
                                    goNext={() => setIsRequireSlideOpened(true)}
                                    handleHiddenNextTime={true}
                                    slideNumber={2}
                                    totalSlides={totalSlides}
                                />
                            </div>
                        </div>
                    )}

                    <div className="require">
                        <div className="slide">
                            <OnboardingSlide
                                isOpen={isRequireSlideOpened}
                                children={
                                    <div className="require-slide">
                                        <div>
                                            <div className="head">
                                                <div className="shape">
                                                    <CautionShape />
                                                </div>
                                                <div className="text-sm">
                                                    重要
                                                </div>
                                            </div>
                                            <div className="texts">
                                                <p>
                                                    セキュリティの観点から、生成されたアイディアは
                                                    <br />
                                                    お使いの端末のみで閲覧できます。
                                                    <br />
                                                    また、ブラウザのキャッシュが消えるとともにデータも
                                                    <br />
                                                    消えますので、随時ダウンロードしてお使いください。
                                                    <br />
                                                    <br />
                                                    未発表商品情報や個人情報の入力はしないでください。
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                }
                                goNext={handleClose}
                                handleHiddenNextTime={false}
                                slideNumber={3}
                                totalSlides={totalSlides}
                                requireSlide={true}
                            />
                            {isRequireSlideOpened && (
                                <button className="close" onClick={handleClose}>
                                    <CrossShape />
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Onboarding
