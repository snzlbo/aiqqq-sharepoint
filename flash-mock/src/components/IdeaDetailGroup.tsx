import React, { useEffect, useRef, useState } from 'react'
import { Swiper, SwiperSlide } from 'swiper/react'
import SwiperCore from 'swiper'
import { Navigation, Keyboard, Mousewheel } from 'swiper/modules'
SwiperCore.use([Navigation, Keyboard, Mousewheel])
import 'swiper/swiper-bundle.css'
import {
    BackfaceScrollingDisabled,
    currentIdeaGroupId,
    currentIdeaId,
    currentIdeaThemeId,
    ideaDetailGroupOpened,
    ideaDetailGroupClosing,
    filterStatus,
    clipboardText,
} from '@store/store.ts'
import useAnimationClose from 'package/hooks/useAnimationClose.ts'
import type { IdeaThemeType, IdeaType } from '../types/idea.types.ts'
import IdeaDetail from '@components/IdeaDetail'
import ArrowShape from 'package/mock-components/shapes/ArrowShape'
import CautionShape from 'package/mock-components/shapes/CautionShape'
import Btn from 'package/mock-components/Btn'
import DialogModal from 'package/mock-components/DialogModal'
import { useSortIdeas } from '../hooks/useSortIdeas.ts'
import {
    getCurrentTheme,
    getCurrentGroup,
} from '../hooks/useGetCurrentObjects.ts'
import { useStore } from '@nanostores/react'
import { Trans, useTranslation } from 'react-i18next'

interface IdeaDetailGroupProps {
    themeArray: IdeaThemeType[]
    updateIdeas: (theme_id: number, group_id: number, ideas: IdeaType[]) => void
    onGenerateImage: (
        idea: IdeaType,
        setIsShowImageAnimating: (isShowImageAnimating: boolean) => void
    ) => void
    onShowImage: (idea: IdeaType) => void
}
const IdeaDetailGroup = ({
    themeArray,
    updateIdeas,
    onGenerateImage,
    onShowImage,
}: IdeaDetailGroupProps) => {
    const { t } = useTranslation()
    const filteredIdeas = () => {
        switch (filterStatus.get()) {
            case 'bookmark':
                return getCurrentGroup(
                    themeArray,
                    themeId,
                    groupId
                ).ideas.filter((idea) => idea.pinned && !idea.isNew)
            case 'url':
                return getCurrentGroup(
                    themeArray,
                    themeId,
                    groupId
                ).ideas.filter(
                    (idea) => idea.s3_url.trim() !== '' && !idea.isNew
                )
            case 'none':
                return getCurrentGroup(
                    themeArray,
                    themeId,
                    groupId
                ).ideas.filter((idea) => !idea.isNew)
            default:
                return getCurrentGroup(
                    themeArray,
                    themeId,
                    groupId
                ).ideas.filter((idea) => !idea.isNew)
        }
    }
    const swiperRef = useRef<SwiperCore | null>(null)
    const swiperNextButtonRef = useRef<HTMLButtonElement>(null)
    const swiperPrevButtonRef = useRef<HTMLButtonElement>(null)
    const themeId = useStore(currentIdeaThemeId)
    const groupId = useStore(currentIdeaGroupId)

    const [localIdeas, setLocalIdeas] = useState<IdeaType[]>([
        ...filteredIdeas(),
    ])
    const [isPromptCopyModalOpened, setIsPromptCopyModalOpened] =
        useState(false)

    useEffect(() => {
        // マウント時、currentItemId に対応するスライドへ移動
        if (swiperRef.current && localIdeas.length > 0) {
            const index = localIdeas.findIndex(
                (idea) => idea.id === currentIdeaId.get()
            )
            if (index !== -1) {
                // 0ms で即時移動する（必要に応じてアニメーション時間を指定できます）
                swiperRef.current.slideTo(index, 0)
            }
        }
    }, [])

    useEffect(() => {
        setLocalIdeas((prev) => {
            // filteredIdeas を id をキーとして Map にする
            const globalMap = new Map(
                filteredIdeas().map((idea) => [idea.id, idea])
            )
            // ローカルにある各アイデアを、グローバル側に変更があれば上書きする。ただし、順番はそのまま。
            return prev.map(
                (localIdea) => globalMap.get(localIdea.id) ?? localIdea
            )
        })
    }, [filterStatus.get(), themeArray])

    const onBeforeClose = () => {
        BackfaceScrollingDisabled.set(false)
        ideaDetailGroupClosing.set(true) // IdeaDetailGroup を閉じ始めたタイミングで IdeaGroupのソートを実行する
    }

    const onClose = () => {
        ideaDetailGroupOpened.set(false)
    }

    const { isCloseAnimating, handleClose, handleAnimationEnd } =
        useAnimationClose(onBeforeClose, onClose)

    function sortIdeas(idea_id: number, pinned: boolean, s3_url: string) {
        const sortedIdeas = useSortIdeas(
            getCurrentGroup(themeArray, themeId, groupId).ideas,
            idea_id,
            pinned,
            s3_url
        )
        updateIdeas(
            getCurrentTheme(themeArray, themeId).id,
            getCurrentGroup(themeArray, themeId, groupId).id,
            sortedIdeas
        )
    }

    function startGenerate(idea_id: number, is_generating: boolean) {
        // idea_id で指定したアイデアの is_generating を切り替える
        const updateIdea = getCurrentGroup(
            themeArray,
            themeId,
            groupId
        ).ideas.map((idea) =>
            idea.id === idea_id
                ? { ...idea, is_generating: is_generating }
                : idea
        )
        updateIdeas(
            getCurrentTheme(themeArray, themeId).id,
            getCurrentGroup(themeArray, themeId, groupId).id,
            updateIdea
        )
    }

    useEffect(() => {
        // window の wheel イベントで Shift キーの状態に応じて、swiper の mousewheel を有効/無効にする
        const handleWheel = (e: WheelEvent) => {
            if (!swiperRef.current) return
            // Shift キーが押されている場合にのみ Swiper の mousewheel を有効にする
            if (e.shiftKey) {
                swiperRef.current.mousewheel.enable()
            } else {
                swiperRef.current.mousewheel.disable()
            }
        }

        // passive:true により、通常のスクロールは妨げられず、必要な時にのみ内部処理で有効化される
        window.addEventListener('wheel', handleWheel, { passive: true })
        return () => {
            window.removeEventListener('wheel', handleWheel)
        }
    }, [])

    const copyToClipBoard = (prompt: string) => {
        if (!navigator.clipboard) return
        navigator.clipboard.writeText(prompt).then(() => console.log(prompt))
    }

    return (
        <div
            className={`Modal ${isCloseAnimating ? 'Modal--close' : 'Modal--open'}`}
            onAnimationEnd={handleAnimationEnd}
        >
            <div className="inner inner--IdeaDetailGroup">
                <button className="overlay" onClick={handleClose}></button>
                <div className="IdeaDetailGroup">
                    {getCurrentTheme(themeArray, themeId) &&
                        getCurrentGroup(themeArray, themeId, groupId) &&
                        localIdeas.length !== 0 && (
                            <div>
                                <Swiper
                                    className="carousel swiper-init"
                                    keyboard={{
                                        enabled: true,
                                        onlyInViewport: true,
                                    }}
                                    mousewheel={{
                                        enabled: true,
                                        forceToAxis: true,
                                        sensitivity: 1,
                                    }}
                                    navigation={{
                                        prevEl: swiperPrevButtonRef.current,
                                        nextEl: swiperNextButtonRef.current,
                                    }}
                                    allowTouchMove={true}
                                    breakpoints={{
                                        768: {},
                                    }}
                                    onSwiper={(swiper) => {
                                        swiperRef.current = swiper
                                    }}
                                    spaceBetween={80}
                                    slidesPerView={'auto'}
                                    centeredSlides={true}
                                    threshold={5}
                                >
                                    {localIdeas.map((idea) => (
                                        <SwiperSlide
                                            key={idea.id}
                                            className="slide"
                                        >
                                            <div className="slide-inner">
                                                <IdeaDetail
                                                    theme={getCurrentTheme(
                                                        themeArray,
                                                        themeId
                                                    )}
                                                    group={getCurrentGroup(
                                                        themeArray,
                                                        themeId,
                                                        groupId
                                                    )}
                                                    idea={{
                                                        ...idea,
                                                        onUpdate: sortIdeas,
                                                        onStartGenerate:
                                                            startGenerate,
                                                    }}
                                                    ideaDetailGroupClose={
                                                        handleClose
                                                    }
                                                    onGenerateImage={
                                                        onGenerateImage
                                                    }
                                                    onShowImage={onShowImage}
                                                    setIsPromptCopyModalOpened={
                                                        setIsPromptCopyModalOpened
                                                    }
                                                />
                                            </div>
                                        </SwiperSlide>
                                    ))}
                                </Swiper>

                                <div className="navigation navigation--prev">
                                    <button
                                        ref={swiperPrevButtonRef}
                                        className="btn"
                                    >
                                        <ArrowShape />
                                    </button>
                                </div>

                                <div className="navigation navigation--next">
                                    <button
                                        ref={swiperNextButtonRef}
                                        className="btn"
                                    >
                                        <ArrowShape />
                                    </button>
                                </div>
                            </div>
                        )}
                </div>
            </div>

            {/* 以下、モーダル要素 */}
            {isPromptCopyModalOpened && (
                <DialogModal
                    message={
                        <div className="ModalProps--attention">
                            <div className="head">
                                <div className="shape">
                                    <CautionShape />
                                </div>
                                <div className="text-sm">
                                    {t('onboarding.requireSlide.heading')}
                                </div>
                            </div>
                            <div className="texts">
                                <p>
                                    <Trans
                                        i18nKey={
                                            'common.alert.neverDisclosePrompts'
                                        }
                                    />
                                </p>
                            </div>
                        </div>
                    }
                    control={(handleDialogModalClose) => (
                        <div className="buttons">
                            <Btn
                                label={t('idea.common.copy')}
                                onClick={() => {
                                    copyToClipBoard(clipboardText.get())
                                    handleDialogModalClose()
                                }}
                            />
                        </div>
                    )}
                    onModalClose={() => {
                        setIsPromptCopyModalOpened(false)
                    }}
                    keepBackfaceScrollingState={true}
                />
            )}
        </div>
    )
}

export default IdeaDetailGroup
