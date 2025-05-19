import React, { useEffect, useRef, type ChangeEvent } from 'react'

interface AutoResizingTextareaProps
    extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
    value?: string
    placeholder?: string
    onChange: (e: ChangeEvent<HTMLTextAreaElement>) => void
    onKeyDown?: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void
    onCompositionStart?: () => void
    onCompositionEnd?: () => void
    minHeight?: number
    maxHeight?: number
    modifier?: string
    singleLine?: boolean
}

const AutoResizingTextarea: React.FC<AutoResizingTextareaProps> = ({
    value = '',
    placeholder = '',
    onChange,
    onKeyDown = () => {},
    onCompositionStart = () => {},
    onCompositionEnd = () => {},
    minHeight = 0,
    maxHeight = 3000,
    modifier = '',
    singleLine = false,
}) => {
    const textareaRef = useRef<HTMLTextAreaElement>(null)

    // テキストエリアの高さを調整する関数
    const adjustHeight = () => {
        const ta = textareaRef.current
        if (ta) {
            // 一旦高さを自動に設定してからスクロール高さを取得する
            ta.style.height = singleLine ? `${minHeight}px` : 'auto'
            let newHeight = ta.scrollHeight + 1

            // minHeight と maxHeight でクランプ
            if (newHeight < minHeight) {
                newHeight = minHeight
            } else if (newHeight > maxHeight) {
                newHeight = maxHeight
            }
            ta.style.height = `${newHeight}px`
        }
    }

    // 初回レンダリングおよび value 変更時に高さ調整
    useEffect(() => {
        adjustHeight()
    }, [value])

    return (
        <textarea
            className={`AutoResizingTextarea ${modifier}`}
            ref={textareaRef}
            value={value}
            placeholder={placeholder}
            onChange={(e) => {
                onChange(e)
                adjustHeight()
            }}
            onCompositionStart={onCompositionStart}
            onCompositionEnd={onCompositionEnd}
            onKeyDown={onKeyDown}
        />
    )
}

export default AutoResizingTextarea
