import React, { useEffect, useRef } from 'react'
import { AppBarScrolled } from '@store/store.ts'
import BaseAppBar from 'package/mock-components/BaseAppBar.tsx'
import Logo from './ui/Logo.tsx'
import AppBarNavigation from './AppBarNavigation.tsx'

const AppBar = () => {
    const appBarWrapperRef = useRef(null)

    /**
     * AppBarがスクロールして隠れたかどうかを監視
     */
    useEffect(() => {
        if (!appBarWrapperRef.current) return

        const observerOptions = {
            root: null,
            rootMargin: '0px',
            threshold: 0.1,
        }

        const fadeInCallback = (entries: IntersectionObserverEntry[]) => {
            AppBarScrolled.set(!entries[0].isIntersecting)
        }

        const fadeInObserver = new IntersectionObserver(
            fadeInCallback,
            observerOptions
        )
        fadeInObserver.observe(appBarWrapperRef.current)
    }, [])

    return (
        <div ref={appBarWrapperRef}>
            <BaseAppBar
                modifier="BaseAppBar--flash"
                renderApp={<Logo />}
                renderNavigation={<AppBarNavigation />}
            />
        </div>
    )
}

export default AppBar
