import React, { useRef, useEffect, useState } from 'react'
import { filterStatus, language } from '@store/store.ts'
import { useStore } from '@nanostores/react'
import { type FilterCriteria } from '../types/filter.types.ts'
import { useClickOutside } from 'package/hooks/useClickOutside.ts'
import { Trans, useTranslation } from 'react-i18next'

const ListSettings = () => {
    const { t } = useTranslation()
    const pulldownRef = useRef<HTMLDivElement>(null)
    const [filterLabel, setFilterLabel] = useState('filter.label')
    const [isFilterFocused, setIsFilterFocused] = useState(false)
    const isFilterStatus = useStore(filterStatus)
    const currentLanguage = useStore(language)

    const getFilterLabel = (filterCriteria: FilterCriteria) => {
        switch (filterCriteria) {
            case 'bookmark':
                return 'filter.bookmarked'
            case 'url':
                return 'filter.generated'
            case 'none':
            default:
                return 'filter.label'
        }
    }

    useEffect(() => {
        setFilterLabel(getFilterLabel(isFilterStatus))
    }, [isFilterStatus, currentLanguage])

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
                            <Trans i18nKey={filterLabel} />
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
                                    {t('filter.generated')}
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
                                    {t('filter.bookmarked')}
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
                                    {t('filter.clear')}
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
