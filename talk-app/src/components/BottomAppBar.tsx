import { useStore } from '@nanostores/react'
import { bottomAppBarOpened } from '@store/store.ts'
import Btn from 'package/mock-components/Btn'
import PersonShape from '@components/shapes/PersonShape.tsx'
import DownloadShape from 'package/mock-components/shapes/DownloadShape.tsx'

const BottomAppBar = () => {
    const isBottomAppBarOpened = useStore(bottomAppBarOpened)

    const onClose = () => {
        bottomAppBarOpened.set(!isBottomAppBarOpened)
    }

    return (
        <div
            className={`BottomAppBar ${!isBottomAppBarOpened ? 'BottomAppBar--close' : 'BottomAppBar--open'}`}
        >
            <div className="content">
                <Btn label="新規ペルソナを作る" icon={<PersonShape />} />
                <div className="left">
                    <Btn
                        color="tertiary"
                        label="ペルソナをインポート"
                        icon={<DownloadShape />}
                    />
                </div>
            </div>
        </div>
    )
}

export default BottomAppBar
