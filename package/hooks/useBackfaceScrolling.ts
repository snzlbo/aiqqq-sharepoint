import { useEffect } from 'react'
import { useStore } from '@nanostores/react'
import type { WritableAtom } from 'nanostores'

export function useBackfaceScrolling(atomStore: WritableAtom<boolean>) {
    const backfaceScrollingState = useStore(atomStore)

    useEffect(() => {
        if (backfaceScrollingState) {
            document.body.classList.add('overflow-hidden')
        } else {
            document.body.classList.remove('overflow-hidden')
        }
    }, [backfaceScrollingState])
}
