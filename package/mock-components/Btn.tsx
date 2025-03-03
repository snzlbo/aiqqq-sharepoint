type BtnProps = {
    label?: string
    onClick?: () => void
    variant?: 'default' | 'primary' | 'secondary' | 'danger'
    disabled?: boolean
}

const Btn = ({
    label = 'Default',
    onClick,
    variant = 'default',
    disabled = false,
}: BtnProps) => {
    const classNames =
        `Btn Btn--${variant}` + (disabled ? ' Btn--disabled' : '')
    return (
        <button className={classNames} onClick={onClick} disabled={disabled}>
            {label}
        </button>
    )
}

export default Btn
