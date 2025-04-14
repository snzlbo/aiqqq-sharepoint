import React, { useEffect, useRef, useState } from 'react'
import ClockShape from 'package/mock-components/shapes/ClockShape.tsx'
import { useClickOutside } from 'package/hooks/useClickOutside.ts'
import ArrowShape from 'package/mock-components/shapes/ArrowShape.tsx'

interface SuggestFormProps {
    onChange: (value: string) => void
    onFocus: (event: React.FocusEvent<HTMLInputElement>) => void
    suggestWords: string[]
}

const SuggestForm = ({ onChange, onFocus, suggestWords }: SuggestFormProps) => {
    const suggestWordsOther = [
        'BLACK MONDAYセール活用層',
        '国政選挙に行きたくなるアイディア',
    ]

    const themeFieldRef = useRef<HTMLInputElement>(null)
    const popupRef = useRef<HTMLDivElement>(null)
    const toggleRef = useRef<HTMLButtonElement>(null)
    const optionsRef = useRef<HTMLUListElement>(null)
    const [isFieldFocused, setIsFieldFocused] = useState(false)
    const [isSuggestKeywordsOpen, setIsSuggestKeywordsOpen] = useState(false)
    const [currentInput, setCurrentInput] = useState('')

    //suggestWords中から入力値と前方一致するもの
    const startsWith = suggestWords.filter((word) =>
        word.startsWith(currentInput)
    )

    const handleThemeFieldFocusToggle = () => {
        //テーマ入力欄にフォーカスするとき、popupと追加キーワード設定欄を表示
        //テーマ入力欄からフォーカスを外すとき、popupは非表示になるが追加キーワード設定欄は表示されたまま
        setIsFieldFocused(!isFieldFocused)
        setIsSuggestKeywordsOpen(true)
        setIsSuggestKeywordsOpen(true)
    }

    useEffect(() => {
        if (isFieldFocused && themeFieldRef.current) {
            // 入力欄が非表示状態のとき、Visibility:hiddenが設定されていてfocus()が機能しないので、
            // requestAnimationFrameを用いて確実にフォーカスする。
            requestAnimationFrame(() => {
                // １回目のrequestAnimationFrame呼び出し時にはCSSの変更が確定されていない
                requestAnimationFrame(() => {
                    // ２回目のrequestAnimationFrame後はCSSの変更が確定されているので、ここでfocus()を実行。
                    themeFieldRef.current?.focus()
                })
            })
        }
    }, [isFieldFocused])

    useEffect(() => {
        onChange(currentInput)
    }, [currentInput])

    const selectSuggestWord = (word: string) => {
        if (themeFieldRef.current) {
            themeFieldRef.current.value = word
            setCurrentInput(word)
            setIsSuggestKeywordsOpen(false)
            themeFieldRef.current.focus()
        }
    }

    useClickOutside(popupRef, isFieldFocused, () => {
        setIsFieldFocused(false)
    })

    return (
        <div className="SuggestForm">
            <button
                ref={toggleRef}
                onClick={handleThemeFieldFocusToggle}
                className={`field ${currentInput.trim() === '' ? 'field--empty' : 'field--inputted'}`}
            >
                <span className="text">
                    {currentInput ? currentInput : 'グループ名を入力(必須)'}
                </span>
            </button>
            <div
                ref={popupRef}
                className={`popup ${isFieldFocused && 'popup--active'} ${!isSuggestKeywordsOpen && 'popup--down popup--no-border'}`}
            >
                <input
                    className={`field ${!isSuggestKeywordsOpen && 'current'}`}
                    ref={themeFieldRef}
                    onChange={(event) => setCurrentInput(event.target.value)}
                    onFocus={onFocus}
                    onClick={() =>
                        setIsSuggestKeywordsOpen(!isSuggestKeywordsOpen)
                    }
                    type="text"
                    placeholder="グループ名を入力(必須)"
                />
                <ul
                    ref={optionsRef}
                    className={`words ${isSuggestKeywordsOpen && 'words--active'}`}
                >
                    {
                        /*履歴*/
                        currentInput.trim() === '' &&
                            suggestWords.map((word, index) => (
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
                            ))
                    }

                    {currentInput.trim() === '' ? (
                        <li className="category">その他</li>
                    ) : (
                        <li className="category">
                            {startsWith.length === 0
                                ? 'マッチするグループはありません'
                                : 'マッチしたグループ'}
                        </li>
                    )}

                    {currentInput.trim() !== '' &&
                        startsWith.map((word, index) => (
                            <li key={index} className="word">
                                <button
                                    className="text"
                                    onClick={() => selectSuggestWord(word)}
                                >
                                    <span className="icon icon--arrow">
                                        <ArrowShape />
                                    </span>
                                    <span>{word}</span>
                                </button>
                            </li>
                        ))}

                    {currentInput.trim() === '' &&
                        suggestWordsOther.map((word, index) => (
                            <li key={index} className="word">
                                <button
                                    className="text"
                                    onClick={() => selectSuggestWord(word)}
                                >
                                    <span className="icon icon--arrow">
                                        <ArrowShape />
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
