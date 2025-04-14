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
                personaGroupsStrings={personaGroupsStrings}
            />

            {/* 以下、モーダル要素 */}

            {isPersonaExportModalOpened && (
                <DialogModal
                    label={<div>ペルソナをエクスポートする</div>}
                    message={
                        <div className="grid gap-6">
                            <p>
                                選択した{selectedPersonaIds.get().length}
                                人のペルソナをエクスポートします。
                            </p>
                            <p className="text-[13px]">
                                ※エクスポートしたペルソナファイルは
                                <br />
                                ペルソナの新規作成画面から読み込むことができます。
                            </p>
                        </div>
                    }
                    control={(onModalClose) => (
                        <div className="flex justify-center gap-3">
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
                        <div className="grid gap-6">
                            <p>
                                選択した{selectedPersonaIds.get().length}
                                人のペルソナをエクスポートします。
                            </p>
                            <p className="text-[13px]">
                                ※エクスポートしたペルソナファイルは
                                <br />
                                ペルソナの新規作成画面から読み込むことができます。
                            </p>
                        </div>
                    }
                    control={(onModalClose) => (
                        <div className="flex justify-center gap-3">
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
                        <div className="grid gap-6">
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
                        <div className="flex justify-center gap-3">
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
                    label={<div>ペルソナを削除する</div>}
                    message={
                        <div className="grid gap-6">
                            <p>
                                選択した{selectedPersonaIds.get().length}
                                人のペルソナを削除します。
                                <br />
                                本当によろしいですか？
                            </p>
                            <p className="text-[13px]">
                                ※削除したペルソナは復元できません。
                            </p>
                        </div>
                    }
                    control={(onModalClose) => (
                        <div className="flex justify-center gap-3">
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
