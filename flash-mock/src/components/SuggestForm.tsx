import React, { useEffect, useRef, useState } from 'react'
import {
    themeFieldFocused,
    themeInput,
    suggestKeywordsOpen,
    additionalKeywordsOpen,
    language,
} from '@store/store.ts'
import { useStore } from '@nanostores/react'
import ClockShape from '@components/shapes/ClockShape'
import { useClickOutside } from 'package/hooks/useClickOutside.ts'
import { useTranslation } from 'react-i18next'

interface SuggestFormProps {
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => void
    onFocus: (event: React.FocusEvent<HTMLInputElement>) => void
}

const SuggestForm = ({ onChange, onFocus }: SuggestFormProps) => {
    const suggestWords = [
        '2030年のレストラン',
        '飲まないビタミン剤',
        '自動車メーカーがやるべき少子化対策',
        '10年後の保育園',
        '子宮頸がんワクチンの接種を増やす方法',
        '国政選挙に行きたくなるアイデア',
    ]

    const suggestWordsEn = [
        'Restaurants in 2030',
        "Vitamins you don't take",
        'Measures that automakers should take to combat the declining birthrate',
        'Kindergartens in 10 years',
        'How to increase cervical cancer vaccinations',
        'Ideas that will make you want to vote in national elections',
    ]

    const { t } = useTranslation()
    const themeFieldRef = useRef<HTMLInputElement>(null)
    const popupRef = useRef<HTMLDivElement>(null)
    const toggleRef = useRef<HTMLButtonElement>(null)
    const optionsRef = useRef<HTMLUListElement>(null)
    const [currentSuggestWords, setCurrentSuggestWords] = useState(suggestWords)
    const isThemeFieldFocused = useStore(themeFieldFocused)
    const isSuggestKeywordsOpen = useStore(suggestKeywordsOpen)
    const currentThemeInput = useStore(themeInput)
    const languageState = useStore(language)

    useEffect(() => {
        if (languageState === 'en') {
            setCurrentSuggestWords(suggestWordsEn)
        }
    }, [languageState])

    const handleThemeFieldFocusToggle = () => {
        //テーマ入力欄にフォーカスするとき、popupと追加キーワード設定欄を表示
        //テーマ入力欄からフォーカスを外すとき、popupは非表示になるが追加キーワード設定欄は表示されたまま
        themeFieldFocused.set(!isThemeFieldFocused)
        additionalKeywordsOpen.set(true)
        suggestKeywordsOpen.set(true)
    }

    useEffect(() => {
        if (themeFieldFocused.get() && themeFieldRef.current) {
            // テーマ入力欄が非表示状態のとき、Visibility:hiddenが設定されていてfocus()が機能しないので、
            // requestAnimationFrameを用いて確実にフォーカスする。
            requestAnimationFrame(() => {
                // １回目のrequestAnimationFrame呼び出し時にはCSSの変更が確定されていない
                requestAnimationFrame(() => {
                    // ２回目のrequestAnimationFrame後はCSSの変更が確定されているので、ここでfocus()を実行。
                    themeFieldRef.current?.focus()
                })
            })
        }
    }, [isThemeFieldFocused])

    useEffect(() => {
        if (themeFieldRef.current) {
            themeFieldRef.current.value = currentThemeInput
        }
    }, [currentThemeInput])

    const selectSuggestWord = (word: string) => {
        if (themeFieldRef.current) {
            themeFieldRef.current.value = word
            themeInput.set(word)
            suggestKeywordsOpen.set(false)
            themeFieldRef.current.focus()
        }
    }

    useClickOutside(popupRef, isThemeFieldFocused, () => {
        themeFieldFocused.set(false)
    })

    return (
        <div className="SuggestForm">
            <button
                ref={toggleRef}
                onClick={handleThemeFieldFocusToggle}
                className={`display ${currentThemeInput.trim() === '' ? 'display--empty' : 'display--inputted'}`}
            >
                <span className="text">
                    {currentThemeInput
                        ? currentThemeInput
                        : t('generator.themeField.placeholder')}
                </span>
            </button>
            <div
                ref={popupRef}
                className={`popup ${isThemeFieldFocused && 'popup--active'} ${(!isSuggestKeywordsOpen || currentThemeInput.trim() !== '') && 'popup--down'}`}
            >
                <input
                    className={`${(!isSuggestKeywordsOpen || currentThemeInput.trim() !== '') && 'current'}`}
                    ref={themeFieldRef}
                    onChange={onChange}
                    onFocus={onFocus}
                    onClick={() =>
                        suggestKeywordsOpen.set(!isSuggestKeywordsOpen)
                    }
                    type="text"
                    placeholder={t('generator.themeField.placeholder')}
                />
                <ul
                    ref={optionsRef}
                    className={`words ${isSuggestKeywordsOpen && currentThemeInput.trim() === '' && 'words--active'}`}
                >
                    {currentSuggestWords.map((word, index) => (
                        <li key={index} className="word">
                            <button
                                className="text"
                                onClick={() => selectSuggestWord(word)}
                            >
                                <span className="icon">
                                    <ClockShape />
                                </span>
                                <span>{word}</span>
                            </button>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    )
}

export default SuggestForm
