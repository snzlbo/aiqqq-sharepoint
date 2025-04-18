import { multipleSelectMode, groupFilterWord, sortOrder } from '@store/store.ts'
import Btn from 'package/mock-components/Btn'
import { useStore } from '@nanostores/react'
import { useState } from 'react'
import SuggestForm from '@components/ui/SuggestForm.tsx'
import type { PersonaGroupTypes } from '../types/Persona.types.ts'

interface ListSettingProps {
    personaGroups: PersonaGroupTypes[]
}

const ListSetting = ({ personaGroups }: ListSettingProps) => {
    const [currentSortOrderLabel, setCurrentSortOrderLabel] = useState('並替')
    const isMultipleSelectMode = useStore(multipleSelectMode)
    const currentSortOrder = useStore(sortOrder)
    const groupNameList: (string | undefined)[] = personaGroups.map(
        (group) => group.name
    )
    const NormalizedGroupNameList: string[] = groupNameList.filter(
        (groupName) => groupName !== undefined
    )

    // ソート機能
    const toggleSortOrder = () => {
        sortOrder.set(currentSortOrder === 'desc' ? 'asc' : 'desc')
        setCurrentSortOrderLabel(
            sortOrder.get() === 'asc' ? '並替：昇順' : '並替：降順'
        )
    }

    return (
        <div className="ListSettings">
            {!isMultipleSelectMode && (
                <div className="group">
                    <div className="text-[13px]">グループ</div>
                    <div className="functions">
                        <div className="group-filter">
                            <SuggestForm
                                onChange={(value) => {
                                    groupFilterWord.set(value)
                                }}
                                suggestWords={NormalizedGroupNameList}
                                role="filter-group"
                            />
                        </div>
                        <Btn
                            size="sm-icon"
                            color="secondly"
                            label={currentSortOrderLabel}
                            onClick={toggleSortOrder}
                        />
                    </div>
                </div>
            )}

            <div className="group">
                <div className="text-[13px]">ペルソナ</div>
                <div className="functions">
                    {isMultipleSelectMode ? (
                        <Btn
                            size="sm-icon"
                            color="primary"
                            label="選択モードを終了"
                            onClick={() => multipleSelectMode.set(false)}
                        />
                    ) : (
                        <Btn
                            size="sm-icon"
                            color="secondly"
                            label="複数選択"
                            onClick={() => multipleSelectMode.set(true)}
                        />
                    )}
                </div>
            </div>
        </div>
    )
}

export default ListSetting
