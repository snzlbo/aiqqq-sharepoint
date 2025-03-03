import SelectShape from './shapes/SelectShape.tsx'

type SelectOptionProps = {
    label: string
    value: string
}

type SelectProps = {
    options?: SelectOptionProps[]
    onChange?: () => void
    variant?: string
    disabled?: boolean
}

const Select = ({
    options = [],
    onChange,
    variant = 'primary',
    disabled = false,
}: SelectProps) => {
    const classNames =
        `Select Select--${variant}` + (disabled ? ' Select--disabled' : '')
    return (
        <div className="Select">
            <div className="icon">
                <SelectShape />
            </div>
            <select
                className={classNames}
                onChange={onChange}
                disabled={disabled}
            >
                {options?.map((option: SelectOptionProps) => {
                    return <option value={option.value}>{option.label}</option>
                })}
                );
            </select>
        </div>
    )
}

export default Select
