import React, { useEffect, useRef, useState } from 'react'
import { useStore } from '@nanostores/react'
import useAnimationClose from 'package/hooks/useAnimationClose'
import {
    BackfaceScrollingDisabled,
    personaDetailOpened,
    personaTalkOpened,
    bottomAppBarOpened,
    homeOpened,
    homePositionShift,
    currentPersonaId,
} from '@store/store.ts'
import Btn from 'package/mock-components/Btn'
import DialogModal from 'package/mock-components/DialogModal'
import LargeCrossShape from 'package/mock-components/shapes/LargeCrossShape'
import TrashShape from 'package/mock-components/shapes/TrashShape'
import PersonaDetailEditor from '@components/PersonaDetailEditor'
import BalloonShape from '@components/shapes/BalloonShape'
import type { PersonaTypes } from '../types/Persona.types.ts'
import { useCrossFadeOutSetting } from 'package/hooks/useCrossFadeOutSetting.ts'
import { Trans, useTranslation } from 'react-i18next'

interface PersonaDetailProps {
    personaList: PersonaTypes[]
    onDuplicate: (persona: PersonaTypes) => void
    onDelete: (id: string[]) => void
}

const PersonaDetail = ({
    personaList,
    onDuplicate,
    onDelete,
}: PersonaDetailProps) => {
    const { t } = useTranslation()
    const personaDetailRef = useRef<HTMLDivElement>(null)
    const [isEdit, setIsEdit] = useState(false)
    const [isDuplicate, setIsDuplicate] = useState(false)
    const [isCloseConfirmModalOpened, setIsCloseConfirmModalOpened] =
        useState(false)
    const [isRemoveConfirmModalOpened, setIsRemoveConfirmModalOpened] =
        useState(false)
    const isPersonaDetailOpened = useStore(personaDetailOpened)
    const initialValue: PersonaTypes | undefined = personaList.find(
        (persona) => persona.id === currentPersonaId.get()
    )
    const [value, setValue] = useState<PersonaTypes | null>(null) // 表示中の値
    const [draft, setDraft] = useState<PersonaTypes | null>(null) // ドラフトの値

    useEffect(() => {
        if (initialValue) {
            setValue(initialValue)
            setDraft(initialValue)
        }
    }, [initialValue])

    const onBeforeClose = () => {
        useCrossFadeOutSetting(personaDetailRef, homePositionShift)
    }

    const onClose = () => {
        setIsEdit(false)
        setIsDuplicate(false)
        setIsCloseConfirmModalOpened(false)
        setIsRemoveConfirmModalOpened(false)
        personaDetailOpened.set(!personaDetailOpened)
    }

    const { isCloseAnimating, handleClose, handleAnimationEnd } =
        useAnimationClose(onBeforeClose, onClose)

    const handleOnClose = () => {
        // 編集中の場合は確認のダイアログを表示
        if (isEdit) {
            setIsCloseConfirmModalOpened(true)
            return
        }
        handleClose()
        homeOpened.set(true)
        bottomAppBarOpened.set(true)
    }

    /**
     * 編集画面
     */
    const handleEditConfirm = () => {
        setIsEdit(false)
        setValue(draft) //ドラフトの内容を保存する
    }

    const handleEditCancel = () => {
        setIsEdit(false)
        setDraft(value) //ドラフトを保存済みの内容にリセットする
    }

    /**
     * 複製画面
     */
    const handleDuplicateConfirm = () => {
        setIsDuplicate(false)
        if (draft) onDuplicate(draft)
        handleOnClose()
    }

    const handleDuplicateCancel = () => {
        setIsDuplicate(false)
        setDraft(value) //ドラフトを保存済みの内容にリセットする
    }

    /**
     * ペルソナ削除ボタン
     */
    const handleDelete = () => {
        if (value) {
            onDelete([value.id ? value.id : ''])
            handleOnClose()
        }
    }

    /**
     * トークするボタン
     */
    const personaTalkOpen = () => {
        handleClose()
        personaTalkOpened.set(true)
    }

    return (
        <div>
            {isPersonaDetailOpened && (
                <div
                    ref={personaDetailRef}
                    className={`PersonaDetail ${isCloseAnimating ? 'PersonaDetail--close' : 'PersonaDetail--open'}`}
                    onAnimationEnd={handleAnimationEnd}
                >
                    <div className="editor">
                        <PersonaDetailEditor
                            isEdit={isEdit}
                            isDuplicate={isDuplicate}
                            value={value}
                            draft={draft}
                            setDraft={setDraft}
                        />
                    </div>
                    <div
                        className={`BottomNavigation ${isEdit ? 'BottomNavigation--edit' : ''} ${isDuplicate ? 'BottomNavigation--duplicate' : ''}`}
                    >
                        <div className="navigation">
                            <div
                                className={`group group--talk ${!isEdit && !isDuplicate ? 'group--show' : 'group--hide'}`}
                            >
                                <Btn
                                    label={t('personaDetail.chat')}
                                    icon={<BalloonShape />}
                                    color="primary"
                                    onClick={personaTalkOpen}
                                    disabled={isEdit}
                                />
                            </div>
                            <div
                                className={`group ${!isEdit && !isDuplicate ? 'group--show' : 'group--hide'}`}
                            >
                                <Btn
                                    size="sm"
                                    label={t('personaDetail.edit')}
                                    color="secondly"
                                    border="gray"
                                    onClick={() => setIsEdit(true)}
                                />
                                <Btn
                                    size="sm"
                                    label={t('personaDetail.duplicate')}
                                    color="secondly"
                                    border="gray"
                                    onClick={() => setIsDuplicate(true)}
                                />
                                <Btn
                                    size="sm-icon"
                                    label=""
                                    color="secondly"
                                    icon={<TrashShape />}
                                    border="gray"
                                    onClick={() =>
                                        setIsRemoveConfirmModalOpened(true)
                                    }
                                />
                            </div>
                            <div
                                className={`group group--edit ${isEdit ? 'group--show' : 'group--hide'}`}
                            >
                                <Btn
                                    size="sm"
                                    label={t('personaDetail.editMode.back')}
                                    color="secondly"
                                    border="none"
                                    onClick={handleEditCancel}
                                />
                                <Btn
                                    size="sm"
                                    label={t('personaDetail.editMode.confirm')}
                                    color="quaternary"
                                    border="none"
                                    onClick={handleEditConfirm}
                                />
                            </div>
                            <div
                                className={`group group--duplicate ${isDuplicate ? 'group--show' : 'group--hide'}`}
                            >
                                <Btn
                                    size="sm"
                                    label={t(
                                        'personaDetail.duplicateMode.back'
                                    )}
                                    color="secondly"
                                    border="none"
                                    onClick={handleDuplicateCancel}
                                />
                                <Btn
                                    size="sm"
                                    label={t(
                                        'personaDetail.duplicateMode.save'
                                    )}
                                    color="quaternary"
                                    border="none"
                                    onClick={handleDuplicateConfirm}
                                />
                            </div>
                        </div>
                    </div>

                    <button className="IconBtn close" onClick={handleOnClose}>
                        <LargeCrossShape />
                    </button>

                    {/* 以下、モーダル要素 */}

                    {
                        // 編集中に閉じようとしたときのダイアログ
                        isCloseConfirmModalOpened && (
                            <DialogModal
                                message={
                                    <p>
                                        <Trans
                                            i18nKey={
                                                'personaDetail.closeConfirmModal.text'
                                            }
                                        />
                                    </p>
                                }
                                control={(handleDialogModalClose) => (
                                    <div className="buttons">
                                        <Btn
                                            label={t(
                                                'personaDetail.closeConfirmModal.no'
                                            )}
                                            color="secondly"
                                            border="gray"
                                            onClick={handleDialogModalClose}
                                        />
                                        <Btn
                                            label={t(
                                                'personaDetail.closeConfirmModal.close'
                                            )}
                                            onClick={() => {
                                                handleClose()
                                                homeOpened.set(true)
                                                bottomAppBarOpened.set(true)
                                            }}
                                        />
                                    </div>
                                )}
                                onModalClose={() =>
                                    setIsCloseConfirmModalOpened(false)
                                }
                            />
                        )
                    }

                    {
                        // 削除時のダイアログ
                        isRemoveConfirmModalOpened && (
                            <DialogModal
                                label={
                                    <div>
                                        {t(
                                            'personaDetail.removeConfirmModal.title'
                                        )}
                                    </div>
                                }
                                message={
                                    <p>
                                        <Trans
                                            i18nKey={
                                                'personaDetail.removeConfirmModal.text'
                                            }
                                        />
                                    </p>
                                }
                                control={(handleDialogModalClose) => (
                                    <div className="buttons">
                                        <Btn
                                            label={t(
                                                'personaDetail.removeConfirmModal.no'
                                            )}
                                            color="secondly"
                                            border="gray"
                                            onClick={handleDialogModalClose}
                                        />
                                        <Btn
                                            label={t(
                                                'personaDetail.removeConfirmModal.confirm'
                                            )}
                                            onClick={handleDelete}
                                        />
                                    </div>
                                )}
                                onModalClose={() =>
                                    setIsRemoveConfirmModalOpened(false)
                                }
                            />
                        )
                    }
                </div>
            )}
        </div>
    )
}

export default PersonaDetail
