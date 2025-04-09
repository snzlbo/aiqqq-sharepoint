import { useStore } from '@nanostores/react'
import { bottomAppBarOpened } from '@store/store.ts'
import Btn from 'package/mock-components/Btn'
import PersonShape from '@components/shapes/PersonShape.tsx'
import DownloadShape from 'package/mock-components/shapes/DownloadShape.tsx'
import { loadPersonasFromFile } from 'src/server/database/logic' // Adjust the import path

const BottomAppBar = () => {
    const isBottomAppBarOpened = useStore(bottomAppBarOpened)

    const onClose = () => {
        bottomAppBarOpened.set(!isBottomAppBarOpened)
    }

    const handleFileChange = async (event) => {
        const file = event.target.files[0]
        if (file) {
            console.log('File selected:', file.name)
            try {
                await loadPersonasFromFile(file)
                console.log('File processed successfully')
            } catch (error) {
                console.error('Error processing file:', error)
            }
        } else {
            console.log('No file selected')
        }
    }

    return (
        <div
            className={`BottomAppBar ${!isBottomAppBarOpened ? 'BottomAppBar--close' : 'BottomAppBar--open'}`}
        >
            <div className="content">
                <Btn label="新規ペルソナを作る" icon={<PersonShape />} />
                <div className="left">
                    <input
                        type="file"
                        accept=".json"
                        onChange={handleFileChange}
                        style={{ display: 'none' }}
                        id="fileInput"
                    />
                    <label htmlFor="fileInput">
                        <Btn
                            color="tertiary"
                            label="ペルソナをインポート"
                            icon={<DownloadShape />}
                            onClick={() => {
                                const fileInput =
                                    document.getElementById('fileInput')
                                if (fileInput) {
                                    fileInput.click()
                                }
                            }}
                        />
                    </label>
                </div>
            </div>
        </div>
    )
}

export default BottomAppBar
