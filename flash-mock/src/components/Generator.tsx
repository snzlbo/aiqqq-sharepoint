import React, { useRef, useState } from 'react'
import {
    AppBarScrolled,
    BackfaceScrollingDisabled,
    filterStatus,
    themeFieldFocused,
    themeInput,
    additionalKeywordsOpen,
    cloneIdeaId,
} from '@store/store.ts'
import { useStore } from '@nanostores/react'
import Btn from 'package/mock-components/Btn'
import DialogModal from 'package/mock-components/DialogModal'
import SuggestForm from '@components/SuggestForm'
import AdditionalKeywords from '@components/AdditionalKeywords'
import LightningShape from '@components/shapes/LightningShape'
import { useClickOutside } from 'package/hooks/useClickOutside.ts'
import { useTheme } from '@hooks/useTheme'
import { Trans, useTranslation } from 'react-i18next'

interface GeneratorProps {
    onGenerate: (theme: string, keywords: string[]) => void
    onScrollTop: () => void
}

const Generator = ({ onGenerate, onScrollTop }: GeneratorProps) => {
    const { t } = useTranslation()
    const generatorRef = useRef<HTMLDivElement>(null)
    const isAppBarScrolled = useStore(AppBarScrolled)
    const isAdditionalKeywordsOpen = useStore(additionalKeywordsOpen)
    const [selectedKeywords, setSelectedKeywords] = useState<string[]>([])
    const [isConfirmModalOpened, setIsConfirmModalOpened] = useState(false)

    const handleKeywordsChange = (keywords: string[]) => {
        setSelectedKeywords(keywords)
    }

    /**
     * テーマ入力フィールドにフォーカスすると「追加キーワード」制御部分を表示。
     * コンポーネント外をインタラクションすると非表示。
     */
    const handleThemeFieldFocus = () => {
        themeFieldFocused.set(true)
        additionalKeywordsOpen.set(true)
    }

    /**
     * コンポーネント外部をクリックしたら閉じる
     */
    useClickOutside(generatorRef, isAdditionalKeywordsOpen, (event) => {
        /**
         * 例外処理
         */
        if (event) {
            //クリックした外部要素がBaseAppBarだった場合
            const path = event.composedPath ? event.composedPath() : []
            const isBaseAppBar = path.some(
                (node) =>
                    node instanceof HTMLElement &&
                    node.classList.contains('BaseAppBar')
            )

            //テーマ入力欄のフォーカスだけを外す。
            if (isBaseAppBar) {
                themeFieldFocused.set(false)
                return
            }
        }

        themeFieldFocused.set(false)
        additionalKeywordsOpen.set(false)
    })

    /**
     * テーマ生成
     */
    const handleThemeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        themeInput.set(e.target.value)
    }

    const handleGenerate = (filterReset: boolean) => {
        if (filterReset) {
            filterStatus.set('none')
        }
        onGenerate(themeInput.get(), selectedKeywords)
        additionalKeywordsOpen.set(false)
        onScrollTop()
        BackfaceScrollingDisabled.set(false)
        setIsConfirmModalOpened(false)
    }

    //テーマ生成実行前の分岐
    const beforeGenerate = () => {
        //themeが空なら入力欄にフォーカスさせて、生成を実行しない
        if (themeInput.get().trim() === '') {
            handleThemeFieldFocus()
            return
        }

        //絞り込みされている場合は確認のダイアログを出す
        if (filterStatus.get() === 'none') {
            handleGenerate(true)
        } else {
            BackfaceScrollingDisabled.set(true)
            setIsConfirmModalOpened(true)
        }
    }

    return (
        <div
            className={`Generator ${isAdditionalKeywordsOpen ? 'Generator--active' : ''} ${isAppBarScrolled ? 'Generator--scrolled' : ''}`}
            ref={generatorRef}
        >
            <div className="head">
                <div className="inner">
                    <div className="layout">
                        <div className="input">
                            <SuggestForm
                                onChange={handleThemeChange}
                                onFocus={handleThemeFieldFocus}
                            />
                        </div>
                        <div className="control">
                            <Btn
                                size="full"
                                label={t('generator.themeField.generate')}
                                icon={<LightningShape />}
                                onClick={beforeGenerate}
                            />
                        </div>
                    </div>
                </div>
            </div>

            <div className="detail">
                <div className="inner">
                    <div className="layout">
                        <AdditionalKeywords
                            handleKeywordsChange={handleKeywordsChange}
                        />
                    </div>
                </div>
            </div>

            {/* 以下、モーダル要素 */}

            {isConfirmModalOpened && (
                <DialogModal
                    message={
                        <p>
                            <Trans i18nKey={'generator.confirmModal.text'} />
                        </p>
                    }
                    control={() => (
                        <div className="buttons">
                            <Btn
                                label={t('generator.confirmModal.disagree')}
                                color="secondly"
                                border="gray"
                                onClick={() => handleGenerate(false)}
                            />
                            <Btn
                                label={t('generator.confirmModal.agree')}
                                onClick={() => handleGenerate(true)}
                            />
                        </div>
                    )}
                    onModalClose={() => setIsConfirmModalOpened(false)}
                />
            )}
        </div>
    )
}

export default Generator
