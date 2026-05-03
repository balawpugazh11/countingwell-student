import React from 'react';
import './header-component.scss';
import { Constants, ImageConstants } from '../../../constants/constants';
import { getImageSource } from '../../../utility/image-source'
import { Link, Redirect } from 'react-router-dom';
import Path from '../../routes/routes-path';
import Loading from '../../common/loading/loading';
// import Service from '../../../apis/service-manager';
// import Urls from '../../../apis/url';
import SessionCache from '../../routes/session-cache';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faRetweet } from '@fortawesome/free-solid-svg-icons'
// import RewardApi from '../../../apis/rewards'
import Store from '../../../store/store';
import CommonUtils from '../../../utility/common-utilities';
import SharedProfile from '../../../../shared-storage/profile';
import AuthenticateAPI from '../../../apis/authenticate';
import SubjectSelectionShared from '../../../../shared-storage/subject-selection-shared';
import LayoutShared from '../layout-shared/layout-shared';

class Header extends React.Component {

    state = {
        isLogout: false,
        isLoading: false,
        userInfo: {},
        isListening: false,
        goToHomeScreen: false
    };

    constructor(props) {
        super(props);
        this.subjectionSelection = SubjectSelectionShared.getSubjectSelection()
    }

    componentDidMount() {
        let userInfo = SharedProfile.getProfile()
        this.setState({ userInfo })
        // this.getReward()
        Store.setStore("headerComponent", this)
        this.layoutShared = LayoutShared.getLayout()
    }

    // getReward(payload = {}) {
    //     RewardApi.getRewardPoints(payload)
    //         .then(response => {
    //             let reward = response.response
    //             this.setState({ reward: reward, isLoading: false })
    //         }).catch(err => {
    //             this.setState({ isLoading: false })
    //         })
    // }

    handleStartListening = () => {
        // const { isListening } = this.state;

        // if (isListening) {
        //     this.setState({ isListening: false });
        //     window.electron.remoteControl.unsubscribeEvents();
        //     window.electron.remoteControl.close();
        // } else {
        //     this.setState({ isListening: true });
        //     console.log('Opening remote control', window.electron.remoteControl.open);
        //     window.electron.remoteControl.open();

        //     window.electron.remoteControl.subscribeEvents((data) => {
        //         console.log('Received data:', data);
        //     });
        // }
        // window.electron.ipcRenderer.once('ipc-example', (arg) => {
        //     // eslint-disable-next-line no-console
        //     console.log(arg);
        // });
        // window.electron.ipcRenderer.send('ipc-example', ['ping']);

        // window.electron.ipcRenderer.send('toggle-fullscreen', ['ping']);


    };

    componentWillUnmount() {
        // Cleanup on component unmount
        // window.electron.remoteControl.unsubscribeEvents();
        // window.electron.remoteControl.close();
    }


    logout = () => {

        this.props.delegate && this.props.delegate.logout()

        // this.setState({
        //     isLoading: true
        // });

        // AuthenticateAPI.studentLogout().then((res) => {

        //     SharedProfile.setProfile({
        //         isAuthenticated: false
        //     });

        //     this.setState({
        //         isLoading: false,
        //     });

        //     setTimeout(() => {
        //         this.setState({
        //             isLogout: true,
        //         });
        //     }, 200);

        // }).catch(err => {
        //     //console.log(err)
        // })
    }

    goToHomeScreen() {
        return this.props?.delegate?.props?.history?.push({ pathname: Path.HOME })
    }

    showSubjectSelection() {
        this.layoutShared.showSubjectSelection()
        // console.log(this.subjectionSelection)
        // window.location.reload();
        // return this.props?.delegate?.props?.history?.push({ pathname: Path.HOME, state: { showSubjectSelection: true, key: Date.now() } })
    }

    goToHome() {
        // this.setState({goToHomeScreen : true})
        window.location.reload()
    }


    render() {
        return (
            <header className={`cw-header header-bg ${this.props.transparent ? '' : ''}`}
                style={{ display: `${this.props.showHideHeader ? "" : "none"}` }}>
                {this.state.isLoading && <Loading></Loading>}
                {this.state.isLogout && <Redirect to={Path.LOGIN} />}
                <div className="cw-header__container container-fluid">
                    <div className="row align-items-center no-gutters w-100">
                        <div className="col-auto">
                            <div className="logo-container">
                                <button
                                    type="button"
                                    className="menu-toggle mr-2"
                                    aria-label="Toggle sidebar"
                                    onClick={() => this.props.delegate.toggleSidebar(!this.props.delegate.state.hideSideBar, null, true)}
                                >
                                    <div className="bar"></div>
                                    <div className="bar"></div>
                                    <div className="bar"></div>
                                </button>
                                <button type="button" className='brand-button cursor-pointer' onClick={() => this.goToHome()}>
                                    <img className="logo" src={getImageSource(ImageConstants.CW_LOGO)} alt="Countingwell" />
                                </button>
                            </div>
                        </div>
                        <div className="col header-right-column">
                            <div className="header-right-container">
                                <div className='d-flex align-items-center user-summary'>
                                    <img className='user-name-icon-size mr-1' src={getImageSource(ImageConstants.USER_NAME_ICON)} alt="" />
                                    <div className='user-name-text mr-2'>{this.state.userInfo.name}</div>
                                </div>

                                {!this.props.from || this.props.from != 'VERIFY_SCREEN' ?
                                    <>
                                        <button type="button" className='school-container header-action-btn' onClick={() => this.goToHomeScreen()}>
                                            <img className='home-icon cursor-pointer' src={getImageSource(ImageConstants.HOME_ICON)} alt="Home" />
                                        </button>
                                        {
                                            this.state.userInfo?.isSuperAdmin ?
                                                <div className='school-container'>
                                                    <div className='text-right'>
                                                        <Link to={Path.SCHOOLS} className="header-link-btn" aria-label="Switch school">
                                                            <FontAwesomeIcon className="cursor-pointer" icon={faRetweet} />
                                                        </Link>
                                                    </div>
                                                </div> : ""
                                        }

                                        <div className='icon-wrapper' aria-hidden="true">
                                            <img className='bell-icon' src={getImageSource(ImageConstants.NOTIFICATION_BELL_ACTIVE)} alt="" />
                                        </div>
                                    </> : ''}

                                <button type="button" className='icon-wrapper header-action-btn' onClick={() => this.showSubjectSelection()} aria-label="Change subject">
                                    <img className='bell-icon cursor-pointer' src={getImageSource(ImageConstants.SUBJECT_CHANGE_ICON)} alt="Change subject" />
                                </button>

                                {this.props.from && this.props.from == 'VERIFY_SCREEN' ? <span className='pr-2 logout-text'>Logout</span> : ''}

                                <button type="button" className='logout-button-wrapper cursor-pointer' onClick={this.logout}>
                                    <div className='logout-text'>LOGOUT</div>
                                    <div><img className="logout-icon pt-2 pb-2" src={getImageSource(ImageConstants.LOGOUT_ICON_RED)} alt="Logout" ></img></div>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </header>
        );
    }
}

export default Header;