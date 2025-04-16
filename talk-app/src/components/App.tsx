import { useCallback, useEffect, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollToPlugin } from 'gsap/ScrollToPlugin'
gsap.registerPlugin(ScrollToPlugin)
import {
    type StoresType,
    BackfaceScrollingDisabled,
    personaDetailOpened,
    personaTalkOpened,
    personaRegisterOpened,
    bottomAppBarOpened,
    homeOpened,
    homeScrollingPosition,
    homePositionShift,
    homeCurrentGroupId,
    faqOpened,
    settingOpened,
    currentPersonaId,
    multipleSelectMode,
} from '@store/store.ts'
import { useStore } from '@nanostores/react'
import type {
    CreatePersonaDto,
    PersonaGroupTypes,
    PersonaTypes,
} from '../types/Persona.types.ts'
import AppBar from '@components/AppBar'
import BottomAppBar from '@components/BottomAppBar'
import ListSetting from '@components/ListSetting'
import PersonaGroup from '@components/PersonaGroup'
import PersonaDetail from '@components/PersonaDetail'
import PersonaTalk from '@components/PersonaTalk'
import PersonaRegister from '@components/PersonaRegister'
import FaqScreen from '@components/FaqScreen'
import SettingScreen from '@components/SettingScreen'
import {
    DummyPersonaGroupData,
    CombineDummyPersonaData,
} from '@data/persona.data'
import { useBackfaceScrolling } from 'package/hooks/useBackfaceScrolling.ts'
import { createGroup, listGroups } from 'src/server/database/group.ts'
import {
    createPersona,
    listPersonas,
    listPersonasByGroup,
} from 'src/server/database/persona.ts'
import { getPromptTemplate } from 'src/server/database/prompt.ts'
import type { Group } from 'src/types/Group.types.ts'
import type { PromptTemplate } from 'src/types/Prompt.types.ts'

const App = ({
    isBackfaceScrollingDisabled = false,
    isPersonaDetailOpened = false,
    isPersonaTalkOpened = false,
    isPersonaRegisterOpened = false,
    isBottomAppBarOpened = true,
    isHomeOpened = false,
    isFaqOpened = false,
    isSettingOpened = false,
}: StoresType) => {
    let hasRunInitialEffect = false
    const [personaList, setPersonaList] = useState<PersonaTypes[]>([])
    const [personaGroups, setPersonaGroups] = useState<PersonaGroupTypes[]>([])
    const [isCreating, setIsCreating] = useState(false)
    const [isGroupUpdating, setIsGroupUpdating] = useState(false)
    const [groups, setGroups] = useState<Group[]>([])
    const [prompts, setPrompts] = useState<PromptTemplate | null>(null)
    const homeOpenedStore = useStore(homeOpened)
    const homePositionShiftStore = useStore(homePositionShift)

    const fetchData = useCallback(async () => {
        const groups = await listGroups()
        const groupedPersonas = await listPersonasByGroup(1)
        const personas = await listPersonas()
        const prompts = await getPromptTemplate()

        setPersonaList(personas)
        setGroups(groups)
        setPersonaGroups(groupedPersonas)
        setPrompts(prompts)
    }, [])

    /**
     * コンポーネントがマウントされた時、モックの初期状態を設定する。
     */
    useEffect(() => {
        if (!hasRunInitialEffect) {
            hasRunInitialEffect = true
            BackfaceScrollingDisabled.set(isBackfaceScrollingDisabled)
            personaDetailOpened.set(isPersonaDetailOpened)
            personaTalkOpened.set(isPersonaTalkOpened)
            personaRegisterOpened.set(isPersonaRegisterOpened)
            bottomAppBarOpened.set(isBottomAppBarOpened)
            homeOpened.set(isHomeOpened)
            faqOpened.set(isFaqOpened)
            settingOpened.set(isSettingOpened)
            currentPersonaId.set(null)
        }
        fetchData()
    }, [])

    /**
     * ホーム画面の開閉時の処理
     */
    useEffect(() => {
        if (!homeOpenedStore) {
            multipleSelectMode.set(false)
            window.scrollTo(0, 0)
            return
        }

        //通常は、遷移時に保持した位置にスクロール
        const scrollPosition = homeScrollingPosition.get()
        window.scrollTo(0, scrollPosition)
    }, [homeOpenedStore])

    useEffect(() => {
        //ペルソナを新たに追加した場合は、グループの先頭にスクロール
        const currentGroup = homeCurrentGroupId.get()
        if (isCreating && currentGroup) {
            gsap.to(window, {
                duration: 0,
                ease: 'power2.out',
                scrollTo: {
                    y: '#' + currentGroup,
                    offsetY: 30,
                },
            })
            setIsCreating(false)
            return
        }
    }, [isCreating])

    useEffect(() => {
        if (isGroupUpdating) {
            DeleteEmptyGroup()
            setIsGroupUpdating(false)
        }
    }, [personaList])

    const checkPersonaId = (persona: PersonaTypes, keys: number[]) => {
        if (persona.id) return keys.includes(persona.id)
    }

    const checkGroupId = (group_id: number) =>
        groups.map((group) => group.id).includes(group_id)

    const UpdatePersonaGroup = (
        updatingPersonas: number[],
        group_id: number,
        group: string
    ) => {
        setIsGroupUpdating(true)

        // グループ名が一致するグループが既に存在するかチェック
        const groupExists = personaGroups.some(
            (personaGroup) => personaGroup.name === group
        )
        if (groupExists) {
            // 一致するものがなければグループ作成
            CreateGroup(group)
        } else {
            homeCurrentGroupId.set(group_id)
        }

        const newPersonaList = personaList.map((persona) =>
            checkPersonaId(persona, updatingPersonas)
                ? { ...persona, group_id: group_id, group: group }
                : persona
        )
        setPersonaList(newPersonaList)

        //移動先のグループにスクロールする
        const currentGroup = homeCurrentGroupId.get()
        if (currentGroup) {
            gsap.to(window, {
                duration: 0.6,
                ease: 'power2.out',
                scrollTo: {
                    y: '#' + currentGroup,
                    offsetY: 30,
                },
            })
            setIsCreating(false)
            return
        }
    }

    const CreateGroup = async (group_name: string) => {
        const group_id = await createGroup(group_name)
        await fetchData()
        homeCurrentGroupId.set(group_id)
    }
    const DeleteEmptyGroup = () => {
        const newGroups = personaGroups.filter(
            (group) => group.personaList.length > 0
        )
        setPersonaGroups(newGroups)
    }
    const CreatePersona = async (
        persona: CreatePersonaDto,
        group_name?: string
    ) => {
        // グループ名が空欄なら'未設定'を入力

        // グループ名が一致するグループが既に存在するかチェック
        const index = groups.findIndex((group) => group.id === persona.group_id)

        if (index === -1 && group_name) {
            await CreateGroup(group_name)
            // ペルソナ自体のgroup_idにも割り当て
            persona.group_id = homeCurrentGroupId.get()
        } else {
            homeCurrentGroupId.set(groups[index].id ?? null)
        }

        setIsCreating(true)
        await createPersona(persona)
        setIsCreating(false)
    }
    const DeletePersona = (deletingPersonas: number[]) => {
        setIsGroupUpdating(true)
        const newPersonaList = personaList.map((persona) =>
            checkPersonaId(persona, deletingPersonas)
                ? { ...persona, is_deleting: true }
                : persona
        )
        setPersonaList(newPersonaList)
    }

    /**
     * モーダル展開時などの背景スクロールの禁止／許可切り替え
     */
    useBackfaceScrolling(BackfaceScrollingDisabled)

    return (
        <div>
            <div
                className={`Home ${homeOpenedStore ? 'open' : 'close'}`}
                style={{ top: `${-homePositionShiftStore}px` }}
            >
                <AppBar />
                <div className="grid gap-8 px-7 pt-4 pb-16">
                    <ListSetting />
                    <main>
                        <div className="grid gap-16">
                            {personaGroups.map(
                                (group, index) =>
                                    checkGroupId(group.id) && (
                                        <PersonaGroup
                                            key={index}
                                            {...group}
                                            personaList={personaList}
                                            setPersonaList={setPersonaList}
                                        />
                                    )
                            )}
                        </div>
                    </main>
                </div>
                <BottomAppBar
                    deletePersona={DeletePersona}
                    updatePersonaGroup={UpdatePersonaGroup}
                    personaGroups={personaGroups}
                />
            </div>
            <PersonaDetail
                personaList={personaList}
                onDuplicate={CreatePersona}
                onDelete={DeletePersona}
            />
            <PersonaTalk personaList={personaList} />
            <PersonaRegister onCreate={CreatePersona} />
            <FaqScreen />
            <SettingScreen />
        </div>
    )
}

export default App
