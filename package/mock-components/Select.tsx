import SelectShape from './shapes/SelectShape.tsx'

type SelectOptionProps = {
    label: string
    value: string
}

type SelectProps = {
    options?: SelectOptionProps[]
    onChange?: () => void
    color?: string
    border?: 'none' | 'gray'
    disabled?: boolean
}

const Select = ({
    options = [],
    onChange,
    color = 'primary',
    border = 'none',
    disabled = false,
}: SelectProps) => {
    const classNames =
        `Select Select--${color} Select--border-${border}` +
        (disabled ? ' Select--disabled' : '')
    return (
        <div className={classNames}>
            {/*
            <div className="icon">
                <SelectShape />
            </div>
            */}
            <select onChange={onChange} disabled={disabled}>
                {options?.map((option: SelectOptionProps, index) => {
                    return (
                        <option key={index} value={option.value}>
                            {option.label}
                        </option>
                    )
                })}
                );
            </select>
        </div>
    )
}

export default Select
