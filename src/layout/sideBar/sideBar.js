import React from 'react';
import './sideBar.scss'
import SessionCache from '../../home/components/routes/session-cache';


export default class SideBar extends React.Component {
    state = {
        user: {},
        activeIndex: 0
    }
    constructor(props) {
        super(props)

        if (this.props.location.pathname) {
            let pathIndex = 0

            for (let i = 0; i < this.props.routes.length; i++) {

                if (this.props.location.pathname == this.props.routes[i].path) {
                    pathIndex = i
                    break
                }
            }

            this.state.activeIndex = pathIndex
        }
    }

    componentDidMount() {
        let user = SessionCache.getUser()
        this.setState({ user })
    }

    onClickRoutes = (index, route) => {
        //console.log(this.props)
        this.props.history.push(route.path)
        this.setState({ activeIndex: index })
    }


    render() {
        return (
            <div className='side-bar'>
                <div id="scroll-1" className='container'>

                    <div className='profile-container'>
                        <div className='profile-image-wrapper'><div className='profile-image'>
                            <img src={this.state?.user?.image || 'https://cfr.annauniv.edu/research/images/anna.png'} className='profile-image-size' />
                        </div></div>
                        <div className='profile-title pt-2 text-center'>
                            {this.state?.user?.name || ""}
                        </div>
                    </div>

                    {this.props.routes && this.props.routes.length ? <div className='routes-container'>

                        <div className={`route-wrapper ${this.state.activeIndex == 0 ? 'border-bottom-right-radius' : ''}`}>
                            <div className='route-title-wrapper'><span className='route-title'></span></div>
                        </div>

                        {this.props.routes.map((route, index) => (
                            <div key={route.title} className={`${index == this.state.activeIndex ? 'active-menu-bg' : ''}`} onClick={() => this.onClickRoutes(index, route)}>
                                <div className={`route-wrapper
                            ${index == this.state.activeIndex - 1 ? 'border-bottom-right-radius' : ''}
                            ${index == this.state.activeIndex + 1 ? 'border-top-right-radius' : ''}
                            ${index == this.state.activeIndex ? 'active-menu' : ''}
                            ${index == this.props.routes.length - 1 && this.state.activeIndex != this.props.routes.length - 1 ? ' padding-bottom-for-last-child' : ''}`}
                                >
                                    <img className='route-icon' src={index == this.state.activeIndex ? route.activeIcon : route.inActiveIcon} />
                                    <div className='route-title-wrapper'><span className={`route-title  ${index == this.state.activeIndex ? 'active-route-title' : ''}`}>{route.title}</span></div>
                                    <div className='route-sub-title-wrapper'><span className={`route-sub-title  ${index == this.state.activeIndex ? 'active-route-sub-title' : ''}`}>{route.subTitle}</span></div>
                                </div>
                            </div>
                        ))}

                        {this.state.activeIndex == this.props.routes.length - 1 ? <div className={`route-wrapper border-top-right-radius padding-bottom-for-last-child`}>
                            <div className='route-title-wrapper'><span className='route-title'></span></div>
                        </div> : <></>}

                    </div> : ""}

                </div>
            </div >
        )
    }
}