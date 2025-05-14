import React, { useEffect } from 'react'
import {
    BackfaceScrollingDisabled,
    ideaDetailGroupOpened,
    currentIdeaThemeId,
    currentIdeaGroupId,
    currentIdeaId,
} from '@store/store.ts'
import { type IdeaThemeType, type IdeaType } from '../types/idea.types.ts'
import BookmarkShape from '@components/shapes/BookmarkShape'
import LoadingDotShape from '@components/shapes/LoadingDotsShape.tsx'
import generateIcon from '@assets/images/genrate.webp'
import { useState } from 'react'

import { generateImage } from "@backend/controller/generateImage.ts";
import {
  addPin,
  deletePin
} from "@backend/database/pin.ts"
import { useTheme } from '@hooks/useTheme.ts'
import { useTranslation } from 'react-i18next'

function Idea({
    id = 0,
    generation_id = 0,
    title = '',
    description = '',
    idea_prompt = '',
    image_prompt = '',
    pinned = false,
    s3_url = '',
    score = 0,
    loaded = false,
    hierarchy = 4,
    order = 0,
    edited = false,
    image_file = null,
    onUpdate = () => {},
    is_generating = false,
    onStartGenerate = () => {},
    theme_id = 0,
    group_id = 0,
    isNew = false,
    ...flipProps
}: IdeaType) {
    const { t } = useTranslation()
    const [isShowImageAnimating, setIsShowImageAnimating] = useState(false)
    const [isGenerating, setIsGenerating] = useState(false)

    const [isProcessing, setIsProcessing] = useState(false);

    useEffect(() => {
        const handleBeforeUnload = (e: BeforeUnloadEvent) => {
        if (isProcessing) {
            e.preventDefault();
            e.returnValue = 'You have an ongoing process. Are you sure you want to leave?';
            return e.returnValue;
        }
        };

        if (isProcessing) {
            window.addEventListener('beforeunload', handleBeforeUnload);
        } else {
            window.removeEventListener('beforeunload', handleBeforeUnload);
        }

        return () => {
            window.removeEventListener('beforeunload', handleBeforeUnload);
        };
    }, [isProcessing]);

    const { loadGenerations } = useTheme()
    /**
     * 画像生成
     */
    async function handleGenerate(event: React.MouseEvent<HTMLButtonElement>) {
        event.stopPropagation()
        setIsProcessing(true)
        try {
            onStartGenerate(id, true)
            setIsGenerating(true)
            setIsShowImageAnimating(true)

            await generateImage(id);
            // //仮想のロード時間。
            await loadGenerations();
        } catch (error) {}
        setIsProcessing(false)
    }

    /**
     * ブックマーク
     */

    async function toggleBookMark(event: React.MouseEvent<HTMLButtonElement>) {
        event.stopPropagation()
        if (!pinned) {
            await addPin(id);
        } else {
            await deletePin({"banner_id": id})
        }

        onUpdate(id, !pinned, s3_url)
    }

    /**
     * アイデア詳細展開
     */
    function openDetail() {
        currentIdeaThemeId.set(theme_id)
        currentIdeaGroupId.set(group_id)
        currentIdeaId.set(id)
        BackfaceScrollingDisabled.set(true)
        ideaDetailGroupOpened.set(true)
    }

    useEffect(() => {
        onUpdate(id, pinned, s3_url)
    }, [isNew])

    return (
        <div {...flipProps}>
            <div
                className={`Idea Idea--generated ${pinned ? 'Idea--bookmarked' : ''} ${loaded ? 'Idea--loaded' : ''}`}
            >
                <div className="inner" onClick={openDetail}>
                    <div className="thumbnail">
                        {!s3_url && (
                            <div
                                className={`generate ${(isGenerating || is_generating) && 'generate--generating'}`}
                            >
                                <div className="spacer">
                                    <button
                                        className={`btn ${(isGenerating || is_generating) && 'btn--generating'}`}
                                        onClick={handleGenerate}
                                    >
                                        <span className="icon">
                                            <img
                                                loading="lazy"
                                                src={generateIcon.src}
                                                alt={image_prompt}
                                                width={36}
                                                height={36}
                                            />
                                        </span>
                                        <span className="text">
                                            {t('idea.idea.generateImage')}
                                        </span>
                                        <span className="dot">
                                            <LoadingDotShape />
                                        </span>
                                    </button>
                                </div>
                            </div>
                        )}
                        {s3_url && (
                            <figure className="image">
                                <div className="clip">
                                    <img
                                        className={`${isShowImageAnimating && 'fade-in'}`}
                                        loading="lazy"
                                        src={s3_url}
                                        alt={image_prompt}
                                        width={256}
                                        height={192}
                                    />
                                </div>
                            </figure>
                        )}
                    </div>
                    <div className="detail">
                        <div className="name">
                            <h2 className="title">{title}</h2>
                            <div className="bookmark">
                                <button
                                    className={`icon ${pinned ? 'icon--bookmarked' : ''}`}
                                    onClick={toggleBookMark}
                                >
                                    <BookmarkShape />
                                </button>
                            </div>
                        </div>
                        <p className="text">{description}</p>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Idea