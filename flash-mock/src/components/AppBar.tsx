import React from 'react'
import BaseAppBar from 'package/mock-components/BaseAppBar.tsx'
import Logo from './ui/Logo.tsx'
import AppBarNavigation from './AppBarNavigation.tsx'

const AppBar = () => {
    return (
        <BaseAppBar
            modifier="BaseAppBar--flash"
            renderBrand={<Logo />}
            renderNavigation={<AppBarNavigation />}
        />
    )
}

export default AppBar
