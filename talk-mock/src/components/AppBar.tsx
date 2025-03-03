import React from 'react'
import BaseAppBar from 'package/mock-components/BaseAppBar.tsx'
import Logo from '@components/ui/Logo.tsx'
import AppBarNavigation from '@components/AppBarNavigation.tsx'

const AppBar = () => {
    return (
        <BaseAppBar
            renderBrand={<Logo />}
            renderNavigation={<AppBarNavigation />}
        />
    )
}

export default AppBar
