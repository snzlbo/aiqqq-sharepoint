import QuestionShape from 'package/mock-components/shapes/QuestionShape.tsx'
import SettingShape from 'package/mock-components/shapes/SettingShape.tsx'

const AppBarNavigation = () => {
    return (
        <div className={'flex'}>
            <button className={'btn flex-1'}>
                <QuestionShape />
            </button>
            <button className={'btn flex-1'}>
                <SettingShape />
            </button>
        </div>
    )
}

export default AppBarNavigation
