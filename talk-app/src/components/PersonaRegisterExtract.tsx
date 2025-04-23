import React from 'react'
import DropZone, {
    type UploadImageProps,
} from 'package/mock-components/DropZone'
import Btn from 'package/mock-components/Btn'
import TripleArrowShape from '@components/shapes/TripleArrowShape'

interface PersonaRegisterExtractProps {
    extractionSource: UploadImageProps[]
    setExtractionSource: (extractionSource: UploadImageProps[]) => void
    isPromptExtracting: boolean
    handleExtract: () => void
    setIsExpertSettingModalOpened: (isExpertSettingModalOpened: boolean) => void
}
const PersonaRegisterExtract = ({
    extractionSource,
    setExtractionSource,
    isPromptExtracting,
    handleExtract,
    setIsExpertSettingModalOpened,
}: PersonaRegisterExtractProps) => {
    return (
        <div className="extract">
            <div className="grid gap-[6px]">
                <DropZone
                    files={extractionSource}
                    setFiles={setExtractionSource}
                    dropZoneOption={{
                        accept: {
                            'image/jpeg': ['.jpg', '.jpeg', '.png'],
                        },
                        maxFiles: 1,
                    }}
                    modifier="DropZone--secondly"
                />
                <p className="notes">
                    アップロードできるファイル形式：Jpeg
                    (参照したい資料をJpeg画像化してください)
                </p>
            </div>
            <div className="submit">
                <Btn
                    label="抽出する"
                    onClick={handleExtract}
                    disabled={
                        extractionSource.length === 0 || isPromptExtracting
                    }
                />
                <Btn
                    label="高度な抽出設定"
                    color="secondly"
                    border="gray"
                    onClick={() => {
                        setIsExpertSettingModalOpened(true)
                    }}
                />
            </div>
            <div className="arrow">
                <TripleArrowShape />
            </div>
        </div>
    )
}

export default PersonaRegisterExtract
