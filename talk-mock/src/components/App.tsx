import { type StoresType, faqOpened, settingOpened } from '@store/modalStore'
import Select from 'package/mock-components/Select'
import Btn from 'package/mock-components/Btn'
import AppBar from '@components/AppBar'
import PersonaCard from '@components/PersonaCard'
import { DummyPersonaData } from '@data/persona.data'
import FaqModal from '@components/modals/FaqModal'
import SettingModal from '@components/modals/SettingModal.tsx'

const App = ({ isFaqOpened = false, isSettingOpened = false }: StoresType) => {
    faqOpened.set(isFaqOpened)
    settingOpened.set(isSettingOpened)

    return (
        <div>
            <AppBar />
            <div className="grid gap-6 px-16 py-16">
                <div className="ListSettings">
                    <Select
                        options={[
                            { label: '昇順', value: 'asc' },
                            { label: '降順', value: 'desc' },
                        ]}
                    />
                    <Btn label="複数選択" />
                </div>
                <main>
                    <section className="PersonaGroup">
                        <h1 className="group">
                            家電メーカーサイトリニューアル
                        </h1>
                        <ul className="content">
                            <PersonaCard {...DummyPersonaData[0]} />
                            <PersonaCard {...DummyPersonaData[1]} />
                            <PersonaCard {...DummyPersonaData[2]} />
                        </ul>
                    </section>
                    <slot />
                </main>
            </div>

            <FaqModal />
            <SettingModal />
        </div>
    )
}

export default App
