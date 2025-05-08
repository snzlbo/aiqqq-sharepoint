import React, { useEffect, useState } from 'react'
import { useStore } from '@nanostores/react'
import { additionalKeywordsInput, language } from '@store/store.ts'
import Btn from 'package/mock-components/Btn'
import KeywordChip from '@components/ui/KeywordChip'
import {
    CandidateKeywords,
    CombinedKeywords,
    CandidateKeywordsEn,
    CombinedKeywordsEn,
} from '@data/group.data.ts'
import { useTranslation } from 'react-i18next'

interface AdditionalKeywordsProps {
    handleKeywordsChange: (keywords: string[]) => void
}

const AdditionalKeywords = ({
    handleKeywordsChange = () => {},
}: AdditionalKeywordsProps) => {
    const { t } = useTranslation()
    const currentAdditionalKeywordsInput = useStore(additionalKeywordsInput)
    const [currentCandidateKeywords, setCurrentCandidateKeywords] =
        useState(CandidateKeywords)
    const [inputText, setInputText] = useState<string>('') // テキストフィールドの入力値用の状態
    const [isFocused, setIsFocused] = useState(false) // テキストフィールドのフォーカス状態
    const [isComposing, setIsComposing] = useState<boolean>(false)
    const languageState = useStore(language)

    useEffect(() => {
        if (languageState === 'en') {
            setCurrentCandidateKeywords(CandidateKeywordsEn)
        }
    }, [languageState])

    useEffect(() => {
        handleKeywordsChange(additionalKeywordsInput.get())
    }, [currentAdditionalKeywordsInput])

    useEffect(() => {
        // テキストフィールドのフォーカスが外れているとき、 currentAdditionalKeywordsInput の内容に合わせて inputText を更新
        if (!isFocused) {
            setInputText(additionalKeywordsInput.get().join('　')) //全角スペース
        }
    }, [currentAdditionalKeywordsInput, isFocused])

    const handleTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setInputText(e.target.value)
    }

    //テキストフィールドのフォーカスが外れたときの処理
    const handleBlur = () => {
        setIsFocused(false)
        // 入力値を半角or全角スペース[\s　]ごとに分解し、trim()でホワイトスペースを除去して空にならない部分をトークンとして取得。
        const tokens = inputText
            .split(/[\s　]+/)
            .filter((token) => token.trim() !== '')

        // 重複するキーワードを除去する
        const filteredToken = new Set(tokens)

        // 最大3件まで（4件目以降は破棄）
        const newKeywords = [...filteredToken].slice(0, 3)
        additionalKeywordsInput.set(newKeywords)
        setInputText(newKeywords.join(' '))
    }

    // エンター押下でフォーカスを外す
    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.keyCode === 13) {
            // e.key === "Enter"
            // IME変換中なら処理をスキップ
            if (isComposing) {
                return
            }
            e.currentTarget.blur()
            //e.preventDefault();
        }
    }

    const handleFocus = () => {
        setIsFocused(true)
    }

    // チェックボックス変更時の処理
    const handleCheckboxChange = (keyword: string, checked: boolean) => {
        if (checked) {
            // 既に3件以上選択されている場合は、未選択のものは追加不可
            if (
                currentAdditionalKeywordsInput.length >= 3 &&
                !additionalKeywordsInput.get().includes(keyword)
            )
                return
            if (!additionalKeywordsInput.get().includes(keyword)) {
                additionalKeywordsInput.set([
                    ...additionalKeywordsInput.get(),
                    keyword,
                ])
            }
        } else {
            additionalKeywordsInput.set(
                additionalKeywordsInput.get().filter((k) => k !== keyword)
            )
        }
    }

    /**
     * ランダム入力機能
     */
    const setRandomKeywords = () => {
        const keywords =
            language.get() === 'ja' ? CombinedKeywords : CombinedKeywordsEn
        const randomKeywords = keywords
            .sort(() => Math.random() - 0.5)
            .slice(0, 3)
        additionalKeywordsInput.set(randomKeywords)
    }

    /**
     * キーワード削除
     */
    const handleRemoveChip = (keyword: string) => {
        additionalKeywordsInput.set(
            additionalKeywordsInput.get().filter((k) => k !== keyword)
        )
    }

    return (
        <div className="input">
            <div className="grid gap-2">
                <div className="text-[13px]">
                    <div>{t('generator.additionalKeywords.label')}</div>
                </div>
                <div className="KeywordSelector">
                    {currentAdditionalKeywordsInput.length === 0 && (
                        <div className="placeholder">
                            {t('generator.additionalKeywords.placeholder')}
                        </div>
                    )}
                    {currentAdditionalKeywordsInput.map((keyword) => (
                        <KeywordChip
                            key={keyword}
                            label={keyword}
                            onRemove={() => handleRemoveChip(keyword)}
                        />
                    ))}
                    <input
                        className={`manual ${isFocused ? 'manual--focused' : ''}`}
                        type="text"
                        value={inputText}
                        onChange={handleTextChange}
                        onFocus={handleFocus}
                        onBlur={handleBlur}
                        onKeyDown={handleKeyDown}
                        onCompositionStart={() => setIsComposing(true)}
                        onCompositionEnd={() => setIsComposing(false)}
                        placeholder={t(
                            'generator.additionalKeywords.placeholder'
                        )}
                    />
                    <div className="random">
                        <Btn
                            size="sm"
                            label={t('generator.additionalKeywords.random')}
                            color="gray"
                            onClick={setRandomKeywords}
                        />
                    </div>
                </div>
            </div>
            <div className="grid gap-2">
                <div className="text-[11px] text-grayscale-600">
                    {t('generator.additionalKeywords.suggest')}
                </div>
                <ul className="flex flex-wrap gap-2">
                    {currentCandidateKeywords.map((keyword) => (
                        <li key={keyword}>
                            <label className="keyword">
                                <input
                                    className=""
                                    type="checkbox"
                                    checked={currentAdditionalKeywordsInput.includes(
                                        keyword
                                    )}
                                    onChange={(e) =>
                                        handleCheckboxChange(
                                            keyword,
                                            e.target.checked
                                        )
                                    }
                                    disabled={
                                        !currentAdditionalKeywordsInput.includes(
                                            keyword
                                        ) &&
                                        currentAdditionalKeywordsInput.length >=
                                            3
                                    }
                                />
                                <span className="chip">{keyword}</span>
                            </label>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    )
}

export default AdditionalKeywords
