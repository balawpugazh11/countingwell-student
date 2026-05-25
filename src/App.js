import React from 'react';
import './App.scss';
import Routes from './home/components/routes/routes';
import SharedThemeCategory from './shared-storage/category-theme'
import { API_CONSTANTS } from './config/constants';
import CommonApi from './home/apis/common';
import { getStaticText } from '../src/home/utility/static-text-modal';
import SharedStaticText from '../src/shared-storage/static-text-store';
import AuthKeys from './shared-storage/auth-keys';
import OnBoardingSharedStorage from './shared-storage/onboarding'
import SharedProfile from './shared-storage/profile';
// import test from './test'

class App extends React.Component {


  constructor(props) {
    super(props);
    this.getConfigurations();
    this.state = {
      isListening: false,
    };
  }


  componentDidMount() {
    this.setSharedThemeCategory()
    // if (window.electron) {
    //   console.log('inside electron,')
    //   window.electron.ipcRenderer.once('ipc-example', (arg) => {
    //     // eslint-disable-next-line no-console
    //     console.log(arg);
    //   });
    //   window.electron.ipcRenderer.send('ipc-example', ['ping']);
    // }

    // this.handleStartListening()

  }

  // handleStartListening = () => {
  //   const { isListening } = this.state;

  //   if (isListening) {
  //     this.setState({ isListening: false });
  //     window.electron.remoteControl.unsubscribeEvents();
  //     window.electron.remoteControl.close();
  //   } else {
  //     this.setState({ isListening: true });
  //     console.log('Opening remote control', window.electron.remoteControl.open);
  //     window.electron.remoteControl.open();

  //     window.electron.remoteControl.subscribeEvents((data) => {
  //       console.log('Received data:', data);
  //     });
  //   }
  //   // window.electron.ipcRenderer.once('ipc-example', (arg) => {
  //   //   // eslint-disable-next-line no-console
  //   //   console.log(arg);
  //   // });
  //   // window.electron.ipcRenderer.send('ipc-example', ['ping']);
  // };

  // componentWillUnmount() {
  //   // Cleanup on component unmount
  //   window.electron.remoteControl.unsubscribeEvents();
  //   window.electron.remoteControl.close();
  // }


  setSharedThemeCategory() {
    CommonApi.getThemeList({ limit: 100 }).then((data) => {

      //console.log(data.response)
      if (data && data.response) {
        let response = {};

        for (let i = 0; i < data.response.length; i++) {

          let theme = data.response[i];
          response[theme.categoryThemeId] = theme;
        }
        SharedThemeCategory.setThemeCategory(response)
      }
    }).catch(err => {
      //console.log(err)
    })
  }

  getConfigurations = () => {

    //this.toggleLoading(true)
    let payload = {
      // configurationType: "STATIC_TEXT"
      limit: 100
    };

    CommonApi.getConfigurationsList(payload).then((data) => {
      // if (err) {
      //   this.toggleLoading(false)
      // }

      if (data && data.response && data.response.length) {

        for (let i = 0; i < data.response.length; i++) {

          let item = data.response[i]

          if (item.configurationType == 'STATIC_TEXT') {
            let contructedData = getStaticText(data.response[i].screens);
            //console.log(contructedData)
            SharedStaticText.setStaticText(contructedData);
          }

          if (item.configurationType == 'AUTH_KEYS') {
            AuthKeys.setAuthKeys(item)
          }

          if (item && item.configurationType == 'ONBOARDING_FLOW' && item.config) {
            OnBoardingSharedStorage.set('config', item && item.config)
          }
        }
      }

      // this.toggleLoading(false)
    }).catch(err => {
      //console.log(err)
      // this.toggleLoading(false)
    })
  }



  render() {
    return (
      <div className="App">
        <Routes></Routes>
        <div>
        //this is an comment
        </div>
      </div>
    );
  }


}


export default App;
