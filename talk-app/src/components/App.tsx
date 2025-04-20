import { useCallback, useEffect, useMemo, useState } from 'react'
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
    groupFilterWord,
    multipleSelectMode,
    currentPrompts,
    sortOrder,
    onboardingOpened,
    showOptionalOnboarding,
} from '@store/store.ts'
import { useStore } from '@nanostores/react'
import type {
    CreatePersonaDto,
    PersonaGroupTypes,
    PersonaTypes,
} from '../types/Persona.types.ts'

import BottomAppBar from '@components/BottomAppBar'
import ListSetting from '@components/ListSetting'
import PersonaGroup from '@components/PersonaGroup'
import PersonaDetail from '@components/PersonaDetail'
import PersonaTalk from '@components/PersonaTalk'
import PersonaRegister from '@components/PersonaRegister'
import FaqScreen from '@components/FaqScreen'
import SettingScreen from '@components/SettingScreen'
import Onboarding from '@components/Onboarding'
import {
    DummyPersonaGroupData,
    CombineDummyPersonaData,
} from '@data/persona.data'
import { useBackfaceScrolling } from 'package/hooks/useBackfaceScrolling.ts'
import {
    createGroup,
    deleteGroup,
    listGroups,
} from 'src/server/database/group.ts'
import {
    bulkDeletePersonas,
    createPersona,
    listPersonasByGroup,
    updatePersona,
} from 'src/server/database/persona.ts'
import { getPromptTemplate } from 'src/server/database/prompt.ts'
import type { Group } from '../types/Group.types.ts'
//import Onboarding from '@components/Onboarding.tsx'

const App = ({
    isBackfaceScrollingDisabled = false,
    isPersonaDetailOpened = false,
    isPersonaTalkOpened = false,
    isPersonaRegisterOpened = false,
    isBottomAppBarOpened = true,
    isHomeOpened = false,
    isFaqOpened = false,
    isSettingOpened = false,
    isOnboardingOpened = false,
    isShowOptionalOnboarding = true,
}: StoresType) => {
    let hasRunInitialEffect = false
    const [personaList, setPersonaList] = useState<PersonaTypes[]>([])
    const [personaGroups, setPersonaGroups] = useState<PersonaGroupTypes[]>([])
    const [groups, setGroups] = useState<Group[]>([])
    const [isCreating, setIsCreating] = useState(false)
    const [isGroupUpdating, setIsGroupUpdating] = useState(false)
    const homeOpenedStore = useStore(homeOpened)
    const homePositionShiftStore = useStore(homePositionShift)
    const currentGroupFilterWord = useStore(groupFilterWord)
    const currentSortOrder = useStore(sortOrder)
    const isOnboardingOpenedStore = useStore(onboardingOpened)
    const filteredPersonaGroups = personaGroups.filter(
        (group) =>
            // group.name が currentGroupFilterWord と部分一致するもの
            group.name && group.name.indexOf(currentGroupFilterWord) !== -1
    )
    // グループの絞り込み結果が変化したか比較するためのスナップショット
    const [
        currentFilteredPersonaGroupResult,
        setCurrentFilteredPersonaGroupResult,
    ] = useState<(string | undefined)[]>(
        filteredPersonaGroups.map((group) => group.name)
    )
    const [isPersonaGroupWrapperAnimating, setIsPersonaGroupWrapperAnimating] =
        useState(false)

    const getPersonaList = useCallback(async () => {
        const filterGroup = currentGroupFilterWord
            ? groups.find((item) => {
                  item.name === currentGroupFilterWord
              })
            : undefined
        const groupedData = await listPersonasByGroup(
            filterGroup?.id,
            currentSortOrder
        )
        setPersonaGroups(groupedData)
    }, [])

    const fetchData = useCallback(async () => {
        const groupsData = await listGroups()
        setGroups(groupsData)
        const prompts = await getPromptTemplate()
        currentPrompts.set(prompts)
        await getPersonaList()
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
            onboardingOpened.set(isOnboardingOpened)
            showOptionalOnboarding.set(isShowOptionalOnboarding)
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

    useEffect(() => {
        // グループの絞り込み結果が変化したかを比較する
        const filteredResult = filteredPersonaGroups.map((group) => group.name)
        // 絞り込み結果が変化していない場合は無視
        if (
            filteredResult.toString() ===
            currentFilteredPersonaGroupResult.toString()
        )
            return
        // 絞り込み結果が変更した場合は新しい値を currentFilteredPersonaGroupResult にセット
        setCurrentFilteredPersonaGroupResult(filteredResult)
        // .PersonaGroupWrapper に CSSのアニメーションを与える
        setIsPersonaGroupWrapperAnimating(true)
    }, [filteredPersonaGroups])

    // const checkPersonaId = (persona: PersonaTypes, keys: number[]) => {
    //     if (persona.id) return keys.includes(persona.id)
    // }

    // const checkGroupId = (group_id: string) => {
    //     // personaList 内に group_id が割り当てられているものがあるかをチェックする。
    //     // 削除アニメーション中（ is_deleting が true のとき ）はまだ personaList 内にオブジェクトとして存在しているが、これも除外する。
    //     const activePersonaList = personaList.filter(
    //         (persona) => !persona.is_deleting
    //     )
    //     const groups = activePersonaList.map((persona) =>
    //         persona.group_id ? persona.group_id : ''
    //     )
    //     const existGroups = groups.filter((group_id, index) => {
    //         return groups.indexOf(group_id) == index
    //     })

    //     return existGroups.includes(group_id)
    // }

    const UpdatePersonaGroup = async (
        updatingPersonas: number[],
        group_id: number | null,
        group_name?: string
    ) => {
        setIsGroupUpdating(true)

        // グループ名が一致するグループが既に存在するかチェック
        const groupExists = personaGroups.some(
            (personaGroup) => personaGroup.name === group_name
        )
        if (!groupExists && group_name) {
            // 一致するものがなければグループ作成
            await CreateGroup(group_name)
        } else {
            homeCurrentGroupId.set(group_id)
        }

        // await updatePersona()
        await Promise.all(
            updatingPersonas.map((persona_id) =>
                updatePersona(persona_id, {
                    group_id: group_id,
                })
            )
        )

        // const newPersonaList = personaList.map((persona) =>
        //     checkPersonaId(persona, updatingPersonas)
        //         ? { ...persona, group_id: group_id, group: group }
        //         : persona
        // )
        // setPersonaList(newPersonaList)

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
        // const newGroup: PersonaGroupTypes = {
        //     id: group_id,
        //     name: group,
        //     personaList: [],
        // }
        // setPersonaGroups([newGroup, ...personaGroups]) // 配列の先頭に追加
        await createGroup(group_name)
            .then(async (group_id) => {
                await listGroups()
                homeCurrentGroupId.set(group_id)
            })
            .catch((err) => {
                console.error(err)
            })
    }
    const DeleteEmptyGroup = () => {
        const emptyGroups = personaGroups.filter(
            (group) => group.personaList.length === 0
        )
        Promise.all(
            emptyGroups.map(async (group) => {
                if (group.id && group.id !== 'ungrouped') {
                    try {
                        await deleteGroup(group.id)
                    } catch (err) {
                        console.error(
                            `Failed to delete group with id ${group.id}:`,
                            err
                        )
                    }
                }
            })
        ).then(async () => {
            await listGroups()
        })
    }
    const CreatePersona = async (
        persona: CreatePersonaDto,
        group_name?: string
    ) => {
        // グループ名が空欄なら'未設定'を入力
        // if (!persona.group) persona.group = '未設定'

        // グループ名が一致するグループが既に存在するかチェック
        const groupExists = personaGroups.some(
            (personaGroup) => personaGroup.name === group_name
        )
        if (!groupExists && group_name) {
            // 一致するものがなければグループ作成
            await CreateGroup(group_name)
            // ペルソナ自体のgroup_idにも割り当て
            persona.group_id = homeCurrentGroupId.get()
        } else {
            homeCurrentGroupId.set(persona.group_id)
        }

        setIsCreating(true)
        await createPersona(persona)
        setIsCreating(false)
        // setPersonaList([
        //     {
        //         ...persona,
        //         id: Math.random().toString(36).substring(2, 10),
        //         is_creating: true,
        //     },
        //     ...personaList,
        // ])
    }
    const DeletePersona = async (deletingPersonas: number[]) => {
        setIsGroupUpdating(true)
        await bulkDeletePersonas(deletingPersonas)
        setIsGroupUpdating(false)
        // const newPersonaList = personaList.map((persona) =>
        //     checkPersonaId(persona, deletingPersonas)
        //         ? { ...persona, is_deleting: true }
        //         : persona
        // )
        // setPersonaList(newPersonaList)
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
                    <ListSetting personaGroups={personaGroups} />
                    <main>
                        <div
                            className={`PersonaGroupWrapper ${isPersonaGroupWrapperAnimating ? 'PersonaGroupWrapper--animating' : ''}`}
                            onAnimationEnd={() =>
                                setIsPersonaGroupWrapperAnimating(false)
                            }
                        >
                            {filteredPersonaGroups.map((group, index) => (
                                <PersonaGroup
                                    key={index}
                                    {...group}
                                    personaList={group.personaList}
                                    setPersonaList={getPersonaList}
                                />
                            ))}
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
            {isOnboardingOpenedStore && <Onboarding />}
        </div>
    )
}

export default App
