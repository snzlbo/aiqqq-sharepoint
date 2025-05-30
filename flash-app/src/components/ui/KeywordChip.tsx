// 選択中のキーワードを表示する要素を「KeywordChip」として定義
interface KeywordChipProps {
    label: string
    onRemove: () => void
}

const KeywordChip = ({ label, onRemove }: KeywordChipProps) => {
    return (
        <div className="KeywordChip">
            <span className="label">{label}</span>
            <button className="close" onClick={onRemove}>
                ×
            </button>
        </div>
    )
}

export default KeywordChip
