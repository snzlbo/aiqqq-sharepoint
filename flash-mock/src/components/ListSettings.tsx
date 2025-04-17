import React, { useRef, useEffect, useState } from 'react'
import { filterStatus } from '@store/store.ts'
import { useStore } from '@nanostores/react'
import { type FilterCriteria } from '../types/filter.types.ts'
import { useClickOutside } from 'package/hooks/useClickOutside.ts'

const ListSettings = () => {
    const pulldownRef = useRef<HTMLDivElement>(null)
    const [filterLabel, setFilterLabel] = useState('none')
    const [isFilterFocused, setIsFilterFocused] = useState(false)
    const isFilterStatus = useStore(filterStatus)

    const getFilterLabel = (filterCriteria: FilterCriteria) => {
        switch (filterCriteria) {
            case 'bookmark':
                return 'ブックマークで絞り込む'
            case 'url':
                return '画像生成済で絞り込む'
            case 'none':
            default:
                return '絞込'
        }
    }

    useEffect(() => {
        setFilterLabel(getFilterLabel(isFilterStatus))
    }, [isFilterStatus])

    const handleFilterToggle = () => {
        setIsFilterFocused(!isFilterFocused)
    }

    const handleFilterCriteria = (filterCriteria: FilterCriteria) => {
        setIsFilterFocused(false)
        filterStatus.set(filterCriteria)
    }

    useClickOutside(pulldownRef, isFilterFocused, () =>
        setIsFilterFocused(false)
    )

    return (
        <div className="ListSettings">
            <div className="inner">
                <div
                    className={`Pulldown ${isFilterFocused ? 'Pulldown--active' : ''}`}
                    ref={pulldownRef}
                >
                    <button className="toggle" onClick={handleFilterToggle}>
                        <div className="Btn Btn--sm Btn--pulldown">
                            {filterLabel}
                        </div>
                    </button>
                    <div className="cover">
                        <div className="options">
                            {isFilterStatus !== 'url' && (
                                <button
                                    className="option"
                                    onClick={(event) => {
                                        event.stopPropagation()
                                        handleFilterCriteria('url')
                                    }}
                                >
                                    画像生成済で絞り込む
                                </button>
                            )}
                            {isFilterStatus !== 'bookmark' && (
                                <button
                                    className="option"
                                    onClick={(event) => {
                                        event.stopPropagation()
                                        handleFilterCriteria('bookmark')
                                    }}
                                >
                                    ブックマークで絞り込む
                                </button>
                            )}
                            {isFilterStatus !== 'none' && (
                                <button
                                    className="option option--secondly"
                                    onClick={(event) => {
                                        event.stopPropagation()
                                        handleFilterCriteria('none')
                                    }}
                                >
                                    絞り込み解除
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default ListSettings
