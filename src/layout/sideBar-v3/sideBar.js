import React from 'react';
import './sideBar.scss'
import SessionCache from '../../home/components/routes/session-cache';
import Services from '../../service/service'
import SharedProfile from '../../shared-storage/profile';
import Path from '../../home/components/routes/routes-path';
import { getImageSource } from '../../home/utility/image-source';
import { ImageConstants } from '../../home/constants/constants';
import LayoutShared from '../../home/components/common/layout-shared/layout-shared';
import ReactTooltip from 'react-tooltip';

export default class SideBar extends React.Component {

    state = {
        user: {},
        activeIndex: 0,
        changeSideBarView: this.props.changeSideBarView || false,
        showSubMenuList: [],
        reload: true,
        imageError: false,
    }

    constructor(props) {
        super(props)

        // Determine the initially active route based on current pathname
        if (this.props.location.pathname) {
            let pathIndex = 0
            for (let i = 0; i < this.props.routes.length; i++) {
                if (this.props.location.pathname === this.props.routes[i].path) {
                    pathIndex = i
                    break
                }
            }
            this.state.activeIndex = pathIndex
        }

        Services.setSideMenu(this)
        this.layoutShared = LayoutShared.getLayout()
    }

    componentDidMount() {
        // Auto-sync active index whenever the route changes
        this.unlisten = this.props.history.listen((location) => {
            if (this.props.routes && this.props.routes.length) {
                const idx = this.props.routes.findIndex(r => r.path === location.pathname)
                if (idx > -1) this.setState({ activeIndex: idx })
            }
        })
        this.checkUserAccess()
    }

    componentWillUnmount() {
        if (this.unlisten) this.unlisten()
    }

    checkUserAccess() {
        const user = SharedProfile.getProfile()
        this.setState({ user })
    }

    refreshSideMenu = () => {
        this.checkUserAccess()
    }

    toggleSideMenu() {
        this.setState({ changeSideBarView: !this.state.changeSideBarView }, () => {
            this.layoutShared.toggleSidebar(this.state.changeSideBarView, null, true)
        })
    }

    onClickRoutes = (index, route, sIndex) => {
        if (route.path && (!route.disabled || this.state.enableAll)) {
            if (!route.subMenus) {
                this.props.history.push(route.path)
                this.setState({ activeIndex: index, activeSubMenuIndex: sIndex })
            }
        }

        // Close sidebar on mobile after navigation
        if (!route.subMenus) {
            const isDesktop = window.innerWidth > 768
            this.setState({ changeSideBarView: isDesktop }, () => {
                this.layoutShared.toggleSidebar(isDesktop, null, !isDesktop)
            })
        }
    }

    toggleSubMenu(index) {
        const showSubMenuList = [...this.state.showSubMenuList]
        // Collapse all others (accordion behaviour)
        this.props.routes.forEach((_, idx) => {
            if (idx !== index) showSubMenuList[idx] = false
        })
        showSubMenuList[index] = !showSubMenuList[index]
        this.setState({ showSubMenuList, selectedIndex: index })
    }

    handleMenuClick(index, route) {
        if (route.subMenus && route.subMenus.length > 0) {
            this.toggleSubMenu(index)
        } else {
            this.onClickRoutes(index, route)
        }
    }

    getAvatarUrl() {
        const { user, imageError } = this.state
        if (!imageError && user?.image) {
            return `https://countingwell-user-profile-pic-prod.s3.ap-south-1.amazonaws.com/${user.image}`
        }
        // Friendly fallback: initials avatar via ui-avatars
        const name = encodeURIComponent(user?.name || 'U')
        return `https://ui-avatars.com/api/?name=${name}&background=6B52C8&color=fff&size=128&rounded=true`
    }

    render() {
        const { changeSideBarView, user, showSubMenuList, selectedIndex } = this.state
        const pathName = this.props.location?.pathname
        const isCollapsed = changeSideBarView

        return (
            <div className={`side-bar-v3 ${isCollapsed ? 'collapsed' : ''}`}>

                {/* ── Collapse / Expand toggle ── */}
                <button
                    type="button"
                    aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                    className="side-bar-change-button d-flex align-items-center justify-content-center cursor-pointer"
                    onClick={() => this.toggleSideMenu()}
                >
                    <img
                        className={`arrow-image-size ${isCollapsed ? 'arrow-flipped' : ''}`}
                        src={getImageSource(isCollapsed ? ImageConstants.RIGHT_ARROW_ORGANGE : ImageConstants.LEFT_ARROW_ORGANGE)}
                        alt={isCollapsed ? 'expand' : 'collapse'}
                    />
                </button>

                <div id="scroll-1" className="sidebar-shell">

                    {/* ── Profile Section ── */}
                    <div className="profile-container">
                        <div className="profile-image-wrapper d-flex justify-content-center align-items-center"
                            data-tip={isCollapsed ? user?.name : ''}
                            data-for="sidebar-tooltip"
                        >
                            <div className={`profile-image ${isCollapsed ? 'profile-image-2' : ''}`}>
                                <div>
                                    <img
                                        src={this.getAvatarUrl()}
                                        className={`cursor-pointer profile-image-size ${isCollapsed ? 'profile-image-size-2' : ''}`}
                                        alt={user?.name || 'Profile'}
                                        onError={() => this.setState({ imageError: true })}
                                        onClick={() => this.props.history.push(Path.MY_PROFILE)}
                                    />
                                </div>
                            </div>
                        </div>

                        {!isCollapsed && (
                            <div className="profile-info text-center">
                                <div className="profile-name">
                                    {user?.name || 'Student'}
                                </div>
                                <div
                                    className="profile-title cursor-pointer"
                                    onClick={() => this.props.history.push(Path.MY_PROFILE)}
                                >
                                    <span>View Profile →</span>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* ── Divider ── */}
                    <div className="sidebar-divider" />

                    {/* ── Navigation Routes ── */}
                    {this.props.routes && this.props.routes.length ? (
                        <nav className="routes-container" aria-label="Main navigation">
                            {this.props.routes.map((route, index) => {
                                if (route.notShowInSideBar) return null

                                const isActive = pathName === route.path
                                const isSubMenuOpen = showSubMenuList[index] && selectedIndex === index
                                const hasSubMenus = route.subMenus && route.subMenus.length > 0

                                return (
                                    <React.Fragment key={route.title}>
                                        <div
                                            className="menu-container"
                                            onMouseEnter={ReactTooltip.rebuild}
                                        >
                                            <div
                                                data-tip={isCollapsed ? route.title : ''}
                                                data-for="sidebar-tooltip"
                                                className={`route-wrapper ${isActive ? 'active-menu' : ''} ${hasSubMenus ? 'has-submenu' : ''}`}
                                                onClick={() => this.handleMenuClick(index, route)}
                                                role="button"
                                                tabIndex={0}
                                                aria-label={route.title}
                                                aria-current={isActive ? 'page' : undefined}
                                                onKeyDown={e => e.key === 'Enter' && this.handleMenuClick(index, route)}
                                            >
                                                <div className={`d-flex align-items-center ${isCollapsed ? 'flex-column justify-content-center' : ''}`}>
                                                    {/* Icon */}
                                                    <img
                                                        className={`route-icon ${isCollapsed ? 'mb-1' : 'mr-2'}`}
                                                        src={isActive ? route.activeIcon : route.inActiveIcon}
                                                        alt={route.title}
                                                    />

                                                    {/* Mini Label for Collapsed State */}
                                                    {isCollapsed && (
                                                        <span className="mini-label">{route.title}</span>
                                                    )}

                                                    {/* Title + chevron */}
                                                    {!isCollapsed && (
                                                        <div className="route-title-wrapper d-flex align-items-center justify-content-between flex-grow-1">
                                                            <span className={`route-title ${route.disabled && !this.state.enableAll ? 'route-title-disabled' : ''}`}>
                                                                {route.title}
                                                            </span>
                                                            {hasSubMenus && (
                                                                <img
                                                                    className={`white-wrrow ml-3 ${isSubMenuOpen ? 'submenu-open' : ''}`}
                                                                    src={getImageSource(isSubMenuOpen
                                                                        ? ImageConstants.WHITE_UP_ANGLE_ARROW
                                                                        : ImageConstants.WHITE_DOWN_ANGLE_ARROW)}
                                                                    alt="toggle submenu"
                                                                />
                                                            )}
                                                        </div>
                                                    )}
                                                </div>

                                                {/* Sub-title (only in expanded state) */}
                                                {!isCollapsed && route.subTitle && (
                                                    <div className="route-sub-title-wrapper">
                                                        <span className="route-sub-title">{route.subTitle}</span>
                                                    </div>
                                                )}
                                            </div>

                                            {/* ── Submenu accordion ── */}
                                            {hasSubMenus && isSubMenuOpen && (
                                                <div className="submenu-list">
                                                    {route.subMenus.map((sRoute, sIndex) => {
                                                        const isSubActive = pathName === sRoute.path
                                                        return (
                                                            <div
                                                                key={sRoute.title}
                                                                className={`route-sub-menu-bg ${isSubActive ? 'active-menu' : ''} ${sRoute.disabled && !this.state.enableAll ? 'route-wrapper-disabled' : ''}`}
                                                                onClick={() => this.onClickRoutes(index, sRoute, sIndex)}
                                                                role="button"
                                                                tabIndex={0}
                                                                aria-label={sRoute.title}
                                                                aria-current={isSubActive ? 'page' : undefined}
                                                                onKeyDown={e => e.key === 'Enter' && this.onClickRoutes(index, sRoute, sIndex)}
                                                            >
                                                                <div className="route-title-wrapper d-flex align-items-center">
                                                                    <img
                                                                        className={`route-icon ${isCollapsed ? '' : 'mr-2'}`}
                                                                        src={isSubActive ? sRoute.activeIcon : sRoute.inActiveIcon}
                                                                        alt={sRoute.title}
                                                                    />
                                                                    <span className={`route-title ${sRoute.disabled && !this.state.enableAll ? 'route-title-disabled' : ''}`}>
                                                                        {sRoute.title}
                                                                    </span>
                                                                </div>
                                                                {sRoute.subTitle && (
                                                                    <div className="route-sub-title-wrapper">
                                                                        <span className="route-sub-title">{sRoute.subTitle}</span>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        )
                                                    })}
                                                </div>
                                            )}
                                        </div>
                                    </React.Fragment>
                                )
                            })}

                            {/* Bottom padding spacer */}
                            <div className="padding-bottom-for-last-child" />
                        </nav>
                    ) : null}
                </div>

                {/* ── Tooltip (only shown when collapsed) ── */}
                <ReactTooltip
                    id="sidebar-tooltip"
                    className="sidebar-tooltip"
                    arrowColor="#3A4168"
                    place="right"
                    type="dark"
                    effect="solid"
                    event="mouseover mouseenter"
                    eventOff="mouseleave mouseout scroll mousewheel blur"
                />
            </div>
        )
    }
}