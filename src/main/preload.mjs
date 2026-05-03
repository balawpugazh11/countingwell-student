// const { contextBridge, ipcRenderer } = require('electron');
// const RemoteControlService = require('./remoteControl');
import { contextBridge, ipcRenderer } from 'electron';
import  {remoteControlService} from './remoteControl.js';

contextBridge.exposeInMainWorld('electron', {
  ipcRenderer: {
    send(channel, args) {
      ipcRenderer.send(channel, args);
    },
    on(channel, func) {
      const subscription = (_event, ...args) => func(...args);
      ipcRenderer.on(channel, subscription);
      return () => ipcRenderer.removeListener(channel, subscription);
    },
    once(channel, func) {
      ipcRenderer.once(channel, (_event, ...args) => func(...args));
    },
  },
  remoteControl: {
    open: () => remoteControlService.open(),
    close: () => remoteControlService.close(),
    subscribeEvents: (callback) => remoteControlService.subscribeEvents(callback),
    unsubscribeEvents: () => remoteControlService.unsubscribeEvents(),
    startRegister: (classNumber, number, registrationKey) =>
      remoteControlService.startRegister(classNumber, number, registrationKey),
    finishRegister: () => remoteControlService.finishRegister(),
  },
});