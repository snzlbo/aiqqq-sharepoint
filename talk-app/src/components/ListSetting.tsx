import { multipleSelectMode } from '@store/store.ts'
import Btn from 'package/mock-components/Btn'
import { useStore } from '@nanostores/react'

interface ListSettingProps {}

const ListSetting = ({}: ListSettingProps) => {
    const isMultipleSelectMode = useStore(multipleSelectMode)

    // 絞り込み、ソート機能 未作成

    return (
        <div className="ListSettings">
            {!isMultipleSelectMode && (
                <div className="group">
                    <div className="text-[13px]">グループ</div>
                    <div className="functions">
                        <Btn size="sm-icon" color="secondly" label="絞込" />
                        <Btn size="sm-icon" color="secondly" label="並替" />
                    </div>
                </div>
            )}

            <div className="group">
                <div className="text-[13px]">ペルソナ</div>
                <div className="functions">
                    {isMultipleSelectMode ? (
                        <Btn
                            size="sm-icon"
                            color="primary"
                            label="選択モードを終了"
                            onClick={() => multipleSelectMode.set(false)}
                        />
                    ) : (
                        <Btn
                            size="sm-icon"
                            color="secondly"
                            label="複数選択"
                            onClick={() => multipleSelectMode.set(true)}
                        />
                    )}
                </div>
            </div>
        </div>
    )
}

export default ListSetting
