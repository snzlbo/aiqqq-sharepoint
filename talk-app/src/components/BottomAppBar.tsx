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
import { useEffect, useMemo, useState } from 'react'
import DialogModal from 'package/mock-components/DialogModal'
import SuggestForm from '@components/ui/SuggestForm'
import PersonaImportModal from '@components/modals/PersonaImportModal'
import type { Group } from '../types/Group.types.ts'
import { createGroup, listGroups } from 'src/server/database/group.ts'

interface BottomAppBarProps {
    deletePersona: (personas: number[]) => void
    updatePersonaGroup: (
        updatingPersonas: number[],
        group_id: number | null,
        group_name: string
    ) => void
}

const BottomAppBar = ({
    deletePersona,
    updatePersonaGroup,
}: BottomAppBarProps) => {
    const [isPersonaImportModalOpened, setIsPersonaImportModalOpened] =
        useState(false)
    const [isPersonaExportModalOpened, setIsPersonaExportModalOpened] =
        useState(false)
    const [isGroupSettingModalOpened, setIsGroupSettingModalOpened] =
        useState(false)
    const [newGroupName, setNewGroupName] = useState<string | null>()
    const [newGroupId, setNewGroupId] = useState<number | null>(null)
    const [isGroupExists, setIsGroupExists] = useState(false)
    const [groups, setGroups] = useState<Group[]>([])
    const [isPersonaDeleteModalOpened, setIsPersonaDeleteModalOpened] =
        useState(false)
    const [isGroupDeleteModalOpened, setIsGroupDeleteModalOpened] =
        useState(false)
    const isBottomAppBarOpened = useStore(bottomAppBarOpened)
    const isMultipleSelectMode = useStore(multipleSelectMode)
    const currentSelectedPersonaIds = useStore(selectedPersonaIds)

    useEffect(() => {
        //複数選択モード解除時にselectedPersonaIdsを空にする
        if (!multipleSelectMode.get()) {
            selectedPersonaIds.set([])
        }
    }, [multipleSelectMode.get()])

    useEffect(() => {
        const fetchGroups = async () => {
            const res = await listGroups()
            console.log('🚀 ~ fetchGroups ~ res:', res)
            setGroups(res)
        }
        fetchGroups()
    }, [])

    const groupNames = useMemo(() => {
        return groups
            .map((group) => group.name)
            .filter((name) => name !== undefined && name !== '')
    }, [groups])

    const personaRegisterOpen = () => {
        //設定画面を閉じて一覧画面を戻ってきたときにスクロール位置を調整するために現在のスクロール位置を取得。
        homeScrollingPosition.set(window.scrollY)
        homePositionShift.set(homeScrollingPosition.get())
        personaRegisterOpened.set(true)
        bottomAppBarOpened.set(false)
        homeOpened.set(false)
    }

    const handleDeletePersona = (personas: number[]) => {
        deletePersona(personas)
        multipleSelectMode.set(false)
    }

    const handleUpdatePersonaGroup = (
        personas: number[],
        group_id: number | null,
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
                        label="新規ペルソナを作る"
                        icon={<PersonShape />}
                        onClick={personaRegisterOpen}
                    />
                    <div className="left">
                        <Btn
                            color="tertiary"
                            label="ペルソナをインポート"
                            icon={<DownloadShape />}
                            onClick={() => setIsPersonaImportModalOpened(true)}
                        />
                    </div>
                </div>

                <div
                    className={`content content--multiple ${isMultipleSelectMode ? 'content--open' : 'content--close'}`}
                >
                    <Btn
                        label="ペルソナをエクスポートする"
                        icon={<DownloadShape />}
                        onClick={() => setIsPersonaExportModalOpened(true)}
                        disabled={currentSelectedPersonaIds.length === 0}
                    />
                    <Btn
                        label="グループを設定する"
                        icon={<MultiPersonaShape />}
                        onClick={() => setIsGroupSettingModalOpened(true)}
                        disabled={currentSelectedPersonaIds.length === 0}
                    />
                    <Btn
                        label="削除する"
                        color="secondly"
                        onClick={() => setIsPersonaDeleteModalOpened(true)}
                        disabled={currentSelectedPersonaIds.length === 0}
                    />
                </div>
            </div>

            <PersonaImportModal
                isOpened={isPersonaImportModalOpened}
                setIsOpened={setIsPersonaImportModalOpened}
            />

            {/* 以下、モーダル要素 */}

            {isPersonaExportModalOpened && (
                <DialogModal
                    label={<div>ペルソナをエクスポートする</div>}
                    message={
                        <div className="ModalProps--messageWithNotes">
                            <p>
                                選択した{selectedPersonaIds.get().length}
                                人のペルソナをエクスポートします。
                            </p>
                            <p className="notes">
                                ※エクスポートしたペルソナファイルは
                                <br />
                                ペルソナの新規作成画面から読み込むことができます。
                            </p>
                        </div>
                    }
                    control={(onModalClose) => (
                        <div className="buttons">
                            <Btn
                                label="キャンセル"
                                color="gray"
                                onClick={onModalClose}
                            />
                            <Btn label="エクスポート" onClick={onModalClose} />
                        </div>
                    )}
                    onModalClose={() => setIsPersonaExportModalOpened(false)}
                />
            )}

            {isPersonaExportModalOpened && (
                <DialogModal
                    label={<div>ペルソナをエクスポートする</div>}
                    message={
                        <div className="ModalProps--messageWithNotes">
                            <p>
                                選択した{selectedPersonaIds.get().length}
                                人のペルソナをエクスポートします。
                            </p>
                            <p className="notes">
                                ※エクスポートしたペルソナファイルは
                                <br />
                                ペルソナの新規作成画面から読み込むことができます。
                            </p>
                        </div>
                    }
                    control={(onModalClose) => (
                        <div className="buttons">
                            <Btn
                                label="キャンセル"
                                color="gray"
                                onClick={onModalClose}
                            />
                            <Btn label="エクスポート" onClick={onModalClose} />
                        </div>
                    )}
                    onModalClose={() => setIsPersonaExportModalOpened(false)}
                />
            )}

            {isGroupSettingModalOpened && (
                <DialogModal
                    label={<div>グループを設定する</div>}
                    message={
                        <div className="ModalProps--messageWithNotes">
                            <SuggestForm
                                onChange={(value) => {
                                    setNewGroupName(value)
                                }}
                                onFocus={() => {}}
                                suggestWords={groupNames}
                            />
                        </div>
                    }
                    control={(onModalClose) => (
                        <div className="buttons">
                            <Btn
                                label={
                                    isGroupExists
                                        ? 'グループに移動する'
                                        : '新規グループをつくる'
                                }
                                onClick={() => {
                                    handleUpdatePersonaGroup(
                                        selectedPersonaIds.get(),
                                        newGroupId,
                                        newGroupName || ''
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
                    label={<div>ペルソナを削除する</div>}
                    message={
                        <div className="ModalProps--messageWithNotes">
                            <p>
                                選択した{selectedPersonaIds.get().length}
                                人のペルソナを削除します。
                                <br />
                                本当によろしいですか？
                            </p>
                            <p className="notes">
                                ※削除したペルソナは復元できません。
                            </p>
                        </div>
                    }
                    control={(onModalClose) => (
                        <div className="buttons">
                            <Btn
                                label="キャンセル"
                                color="gray"
                                onClick={onModalClose}
                            />
                            <Btn
                                label="削除する"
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
