import { useEffect } from 'react'
import { useStore } from '@nanostores/react'
import type { WritableAtom } from 'nanostores'

export function useBackfaceScrolling(atomStore: WritableAtom<boolean>) {
    const backfaceScrollingState = useStore(atomStore)

    useEffect(() => {
        /**
         * スクロールバーの幅を取得
         */
        const scrollBarWidth =
            window.innerWidth - document.documentElement.clientWidth
        document.documentElement.style.setProperty(
            '--scrollbar-width',
            `${scrollBarWidth}px`
        )

        if (backfaceScrollingState) {
            document.body.classList.add('scroll-locked')
        } else {
            document.body.classList.remove('scroll-locked')
        }
    }, [backfaceScrollingState])
}
