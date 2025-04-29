import { useStore } from '@nanostores/react'
import {
    bottomAppBarOpened,
    homeOpened,
    homePositionShift,
    homeScrollingPosition,
    personaRegisterOpened,
    multipleSelectMode,
    selectedPersonaIds,
} from '@store/store.ts'
import type { PersonaGroupTypes } from '../types/Persona.types.ts'
import Btn from 'package/mock-components/Btn'
import PersonShape from '@components/shapes/PersonShape'
import DownloadShape from 'package/mock-components/shapes/DownloadShape'
import MultiPersonaShape from '@components/shapes/MultiPersonaShape'
import { useEffect, useState } from 'react'
import DialogModal from 'package/mock-components/DialogModal'
import SuggestForm from '@components/ui/SuggestForm'
import PersonaImportModal from '@components/modals/PersonaImportModal'
import { Trans, useTranslation } from 'react-i18next'

interface BottomAppBarProps {
    deletePersona: (personas: string[]) => void
    updatePersonaGroup: (
        updatingPersonas: string[],
        group_id: string,
        group: string
    ) => void
    personaGroups: PersonaGroupTypes[]
}

const BottomAppBar = ({
    deletePersona,
    updatePersonaGroup,
    personaGroups,
}: BottomAppBarProps) => {
    const { t } = useTranslation()
    const [isPersonaImportModalOpened, setIsPersonaImportModalOpened] =
        useState(false)
    const [isPersonaExportModalOpened, setIsPersonaExportModalOpened] =
        useState(false)
    const [isGroupSettingModalOpened, setIsGroupSettingModalOpened] =
        useState(false)
    const [newGroupName, setNewGroupName] = useState('')
    const [newGroupId, setNewGroupId] = useState('')
    const [isGroupExists, setIsGroupExists] = useState(false)
    const [isPersonaDeleteModalOpened, setIsPersonaDeleteModalOpened] =
        useState(false)
    const [isGroupDeleteModalOpened, setIsGroupDeleteModalOpened] =
        useState(false)
    const isBottomAppBarOpened = useStore(bottomAppBarOpened)
    const isMultipleSelectMode = useStore(multipleSelectMode)
    const currentSelectedPersonaIds = useStore(selectedPersonaIds)
    const personaGroupsStrings: string[] = personaGroups.map((group) =>
        group.name ? group.name : ''
    )

    useEffect(() => {
        //複数選択モード解除時にselectedPersonaIdsを空にする
        if (!multipleSelectMode.get()) {
            selectedPersonaIds.set([])
        }
    }, [multipleSelectMode.get()])

    useEffect(() => {
        // グループ設定モーダル用の機能。
        const groupExists = personaGroups.filter(
            (personaGroup) => personaGroup.name === newGroupName
        )
        if (groupExists.length !== 0) {
            // 入力中のグループ名がすでに存在する場合。
            setNewGroupId(groupExists[0].id ? groupExists[0].id : '')
            setIsGroupExists(true)
        } else {
            // 入力中のグループ名が存在しない場合
            setNewGroupId(
                'Group_' + Math.random().toString(36).substring(2, 10)
            )
            setIsGroupExists(false)
        }
    }, [newGroupName])

    const personaRegisterOpen = () => {
        //設定画面を閉じて一覧画面を戻ってきたときにスクロール位置を調整するために現在のスクロール位置を取得。
        homeScrollingPosition.set(window.scrollY)
        homePositionShift.set(homeScrollingPosition.get())
        personaRegisterOpened.set(true)
        bottomAppBarOpened.set(false)
        homeOpened.set(false)
    }

    const handleDeletePersona = (personas: string[]) => {
        deletePersona(personas)
        multipleSelectMode.set(false)
    }

    const handleUpdatePersonaGroup = (
        personas: string[],
        group_id: string,
        group: string
    ) => {
        updatePersonaGroup(personas, group_id, group)
        multipleSelectMode.set(false)
    }

    return (
        <div>
            <div
                className={`BottomAppBar ${!isBottomAppBarOpened ? 'BottomAppBar--close' : 'BottomAppBar--open'}`}
            >
                <div
                    className={`content ${!isMultipleSelectMode ? 'content--open' : 'content--close'}`}
                >
                    <Btn
                        label={t('personaRegister.label')}
                        icon={<PersonShape />}
                        onClick={personaRegisterOpen}
                    />
                    <div className="left">
                        <Btn
                            color="tertiary"
                            label={t('personaImport.label')}
                            icon={<DownloadShape />}
                            onClick={() => setIsPersonaImportModalOpened(true)}
                        />
                    </div>
                </div>

                <div
                    className={`content content--multiple ${isMultipleSelectMode ? 'content--open' : 'content--close'}`}
                >
                    <Btn
                        label={t('multipleSelect.exportPersona.label')}
                        icon={<DownloadShape />}
                        onClick={() => setIsPersonaExportModalOpened(true)}
                        disabled={currentSelectedPersonaIds.length === 0}
                    />
                    <Btn
                        label={t('multipleSelect.setGroup.label')}
                        icon={<MultiPersonaShape />}
                        onClick={() => setIsGroupSettingModalOpened(true)}
                        disabled={currentSelectedPersonaIds.length === 0}
                    />
                    <Btn
                        label={t('multipleSelect.deletePersona.label')}
                        color="secondly"
                        onClick={() => setIsPersonaDeleteModalOpened(true)}
                        disabled={currentSelectedPersonaIds.length === 0}
                    />
                </div>
            </div>

            <PersonaImportModal
                isOpened={isPersonaImportModalOpened}
                setIsOpened={setIsPersonaImportModalOpened}
                personaGroupsStrings={personaGroupsStrings}
            />

            {/* 以下、モーダル要素 */}

            {isPersonaExportModalOpened && (
                <DialogModal
                    label={<div>{t('multipleSelect.exportPersona.label')}</div>}
                    message={
                        <div className="ModalProps--messageWithNotes">
                            <p>
                                <Trans
                                    i18nKey={t(
                                        'multipleSelect.exportPersona.message'
                                    )}
                                    values={{
                                        n: selectedPersonaIds.get().length,
                                    }}
                                />
                            </p>
                            <p className="notes">
                                <Trans
                                    i18nKey={t(
                                        'multipleSelect.exportPersona.notes'
                                    )}
                                    values={{
                                        n: selectedPersonaIds.get().length,
                                    }}
                                />
                            </p>
                        </div>
                    }
                    control={(onModalClose) => (
                        <div className="buttons">
                            <Btn
                                label={t('multipleSelect.common.cancel')}
                                color="gray"
                                onClick={onModalClose}
                            />
                            <Btn
                                label={t('multipleSelect.exportPersona.export')}
                                onClick={onModalClose}
                            />
                        </div>
                    )}
                    onModalClose={() => setIsPersonaExportModalOpened(false)}
                />
            )}

            {isGroupSettingModalOpened && (
                <DialogModal
                    label={<div>{t('multipleSelect.setGroup.label')}</div>}
                    message={
                        <div className="ModalProps--messageWithNotes">
                            <SuggestForm
                                onChange={(value) => {
                                    setNewGroupName(value)
                                }}
                                onFocus={() => {}}
                                suggestWords={personaGroupsStrings}
                            />
                        </div>
                    }
                    control={(onModalClose) => (
                        <div className="buttons">
                            <Btn
                                label={
                                    isGroupExists
                                        ? t(
                                              'multipleSelect.setGroup.moveToGroup'
                                          )
                                        : t(
                                              'multipleSelect.setGroup.createNewGroup'
                                          )
                                }
                                onClick={() => {
                                    handleUpdatePersonaGroup(
                                        selectedPersonaIds.get(),
                                        newGroupId,
                                        newGroupName
                                    )
                                    onModalClose()
                                }}
                                disabled={!newGroupName}
                            />
                        </div>
                    )}
                    onModalClose={() => setIsGroupSettingModalOpened(false)}
                />
            )}

            {isPersonaDeleteModalOpened && (
                <DialogModal
                    label={<div>{t('multipleSelect.deletePersona.title')}</div>}
                    message={
                        <div className="ModalProps--messageWithNotes">
                            <p>
                                <Trans
                                    i18nKey={t(
                                        'multipleSelect.deletePersona.message'
                                    )}
                                    values={{
                                        n: selectedPersonaIds.get().length,
                                    }}
                                />
                            </p>
                            <p className="notes">
                                {t('multipleSelect.deletePersona.notes')}
                            </p>
                        </div>
                    }
                    control={(onModalClose) => (
                        <div className="buttons">
                            <Btn
                                label={t('multipleSelect.common.cancel')}
                                color="gray"
                                onClick={onModalClose}
                            />
                            <Btn
                                label={t('multipleSelect.deletePersona.label')}
                                onClick={() => {
                                    handleDeletePersona(
                                        selectedPersonaIds.get()
                                    )
                                    onModalClose()
                                }}
                            />
                        </div>
                    )}
                    onModalClose={() => setIsPersonaDeleteModalOpened(false)}
                />
            )}
        </div>
    )
}

export default BottomAppBar
