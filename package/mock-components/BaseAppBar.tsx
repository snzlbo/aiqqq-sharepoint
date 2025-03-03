import React from 'react'

interface BaseAppBarProps {
    modifier?: string
    renderBrand: React.ReactNode
    renderNavigation: React.ReactNode
}

const BaseAppBar = (props: BaseAppBarProps) => {
    return (
        <header className={`BaseAppBar ${props.modifier}`}>
            <div className={'brand'}>{props.renderBrand}</div>
            <nav className="navigation">{props.renderNavigation}</nav>
        </header>
    )
}

export default BaseAppBar
