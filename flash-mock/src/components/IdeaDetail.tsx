import type {
    IdeaGroupType,
    IdeaThemeType,
    IdeaType,
} from '../types/idea.types.ts'
import { clipboardText } from '@store/store.ts'
import generateIcon from '@assets/images/genrate.webp'
import BookmarkShape from '@components/shapes/BookmarkShape.tsx'
import Btn from 'package/mock-components/Btn.tsx'
import DownloadShape from 'package/mock-components/shapes/DownloadShape.tsx'
import CrossShape from 'package/mock-components/shapes/CrossShape.tsx'
import React, { useEffect, useState } from 'react'
import LoadingDotShape from '@components/shapes/LoadingDotsShape.tsx'
import DummyImage from '@assets/images/placeholder/image1.webp'
import CopyShape from 'package/mock-components/shapes/CopyShape.tsx'
import { useTranslation } from 'react-i18next'

interface IdeaDetailProps {
    theme: IdeaThemeType
    group: IdeaGroupType
    idea: IdeaType
    ideaDetailGroupClose: () => void
    onGenerateImage: (
        idea: IdeaType,
        setIsShowImageAnimating: (isShowImageAnimating: boolean) => void
    ) => void
    onShowImage: (idea: IdeaType) => void
    setIsPromptCopyModalOpened: (isPromptCopyModalOpened: boolean) => void
}

const IdeaDetail = ({
    theme,
    group,
    idea,
    ideaDetailGroupClose,
    onGenerateImage,
    onShowImage,
    setIsPromptCopyModalOpened,
}: IdeaDetailProps) => {
    const { t } = useTranslation()
    const [isShowImageAnimating, setIsShowImageAnimating] = useState(false)

    useEffect(() => {
        // copyToClipBoard のテスト用
        idea.idea_prompt = 'ダミーアイデアプロンプト'
        idea.image_prompt = 'ダミー画像プロンプト'
    }, [])

    function toggleBookMark(event: React.MouseEvent<HTMLButtonElement>) {
        //setBookmark((prev) => !prev)
        if (idea.onUpdate) {
            idea.onUpdate(idea.id, !idea.pinned, idea.s3_url)
        }
    }

    return (
        <div className={`IdeaDetail`}>
            <div className="head">
                <dl className="term">
                    <dt className="label">{t('idea.theme.label')}:</dt>
                    <dd>{theme.name}</dd>
                </dl>
                <dl className="term">
                    <dt className="label">{t('idea.group.keyword')}:</dt>
                    <dd>
                        {group.keywords.length !== 0
                            ? group.keywords.join(', ')
                            : t('idea.group.none')}
                    </dd>
                </dl>
            </div>
            <div className="layout">
                <div className="image">
                    {idea.s3_url ? (
                        <div className="thumbnail">
                            <img
                                loading="lazy"
                                src={idea.s3_url}
                                alt={idea.image_prompt}
                                width={100}
                                height={100}
                            />
                        </div>
                    ) : (
                        <div
                            className={`generate ${idea.is_generating && 'generate--generating'} ${isShowImageAnimating && 'fade-out'}`}
                            onAnimationEnd={() => onShowImage(idea)}
                        >
                            <div className="spacer">
                                <div
                                    className={`btn ${idea.is_generating && 'btn--generating'}`}
                                    onClick={() =>
                                        onGenerateImage(
                                            idea,
                                            setIsShowImageAnimating
                                        )
                                    }
                                >
                                    <div className="icon">
                                        <img
                                            loading="lazy"
                                            src={generateIcon.src}
                                            alt={''}
                                            width={30}
                                            height={30}
                                        />
                                    </div>
                                    <div className="text">
                                        {t('idea.idea.generateImage')}
                                    </div>
                                    {idea.is_generating && (
                                        <div className="dot">
                                            <LoadingDotShape />
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
                <div className="detail">
                    <div className="grid gap-4">
                        <div className="bookmark">
                            <button
                                className={`icon ${idea.pinned ? 'icon--bookmarked' : ''}`}
                                onClick={toggleBookMark}
                            >
                                <BookmarkShape />
                            </button>
                        </div>
                        <div className="text-2xl">{idea.title}</div>
                        <div>{idea.description}</div>
                    </div>
                    <div className="copy">
                        <div className="text-xs">
                            {t('idea.idea.copyPrompt')}
                        </div>
                        <div className="prompts">
                            <Btn
                                label={t('idea.idea.idea')}
                                color="transparent"
                                border="gray"
                                icon={<CopyShape />}
                                onClick={() => {
                                    clipboardText.set(
                                        `ダミー。${idea.title}のアイデアプロンプト`
                                    )
                                    setIsPromptCopyModalOpened(true)
                                }}
                            />
                            <Btn
                                label={t('idea.idea.image')}
                                color="transparent"
                                border="gray"
                                icon={<CopyShape />}
                                onClick={() => {
                                    clipboardText.set(
                                        `ダミー。${idea.title}の画像プロンプト`
                                    )
                                    setIsPromptCopyModalOpened(true)
                                }}
                            />
                        </div>
                    </div>
                </div>
                <div className="control">
                    <Btn
                        label={t('idea.idea.exportPPT')}
                        color="primary"
                        icon={<DownloadShape />}
                    />
                </div>
            </div>
            <button className="close IconBtn" onClick={ideaDetailGroupClose}>
                <CrossShape />
            </button>
        </div>
    )
}

export default IdeaDetail
