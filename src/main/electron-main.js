// const { app, BrowserWindow, ipcMain } = require('electron');
// const path = require('path');
// const {SerialPort} = require('serialport');
// const isDev = require('electron-is-dev');

import { app, BrowserWindow, ipcMain } from 'electron';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import isDev from 'electron-is-dev';
import {SerialPort} from 'serialport';


// // Needed to use __dirname with ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);


var classKeySerialPort;

function createWindow() {
  const win = new BrowserWindow({
    show: false,
    width: 800,
    height: 600,
    webPreferences: {
      preload: join(__dirname, 'preload.mjs'),
      nodeIntegration: false,
      contextIsolation: true,
      nodeIntegrationInWorker: true
    },
  });


  // For Local Testing
  // const startURL = true
  //   ? 'http://localhost:3001'
  //   : `http://localhost:3001`;

    // const startURL = true
    // ? 'http://localhost:3000'
    // : `file://${path.join(__dirname, '../build/index.html')}`;



    // for Online Test Environment - Azure
  // const startURL = true
  //   ? 'http://20.235.246.43:5050/student/login'
  //   : `http://20.235.246.43:5050/student/login')}`;

    const startURL = true
    ? 'http://167.71.231.102:5050/student/login'
    : `http://167.71.231.102:5050/student/login')}`;

  win.loadURL(startURL);

  // if (isDev) {
    win.webContents.openDevTools();
  // }

  win.on('ready-to-show', () => {
    if (!win) {
      throw new Error('"window" is not defined');
    }
    if (process.env.START_MINIMIZED) {
      win.minimize();
    } else {
      win.show();
    }
  });

  win.on('closed', () => {
    // win = null;
    app.quit();
  });

  win.webContents.setWindowOpenHandler((edata) => {
    return { action: 'deny' };
  });

  ipcMain.on('toggle-fullscreen', (event) => {
    const isFullScreen = win.isFullScreen();
    // console.log('full screen called', isFullScreen)
    win.setFullScreen(!isFullScreen);
  });

  ipcMain.on('zoom-out', (event) => {
    const currentZoom = win.webContents.getZoomFactor();
    console.log('zoom out called', currentZoom)
    win.webContents.setZoomFactor(currentZoom - 0.1); // Reduce the zoom factor by 0.1
  });

  ipcMain.on('reset-zoom', () => {
    console.log('zoom reset done')
    win.webContents.setZoomFactor(1); // Reset to actual size (100%)
  });
}

app.on('ready', createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

ipcMain.on('ipc-example', async (event, arg) => {
  const msgTemplate = (pingPong) => `IPC test: ${pingPong}`;
  console.log(msgTemplate(arg), 'test');
  event.reply('ipc-example', msgTemplate('pong'));
});




ipcMain.on('serialport', (event, data) => {
    console.log(data.type)
      switch (data.type) {
          case 'open':
              SerialPort.list().then((ports) => {
                      console.log('ports:', ports)
                      for (var port of ports) {
                          console.log('port vendorId: ' + port.vendorId)
                          event.sender.send('serialport', { type: 'portdata', payload: port })
                          // event.sender.send('serialport', { type: 'portdata', payload: data })
                          // event.sender.send('serialport', { type: 'data', payload: data });
                          if (port.vendorId === '1915' && ((port.productId === '521a' || port.productId === '521A') || (port.productId === 'c00a' || port.productId === 'C00A'))) {
                              classKeySerialPort = new SerialPort({
                                  path: port.path,
                                  baudRate: 115200,
                                  dataBits: 8,
                                  parity: 'none'
                              });
  
                              classKeySerialPort
                                  .on('open', () => {
                                      event.sender.send('serialport', { type: 'opened' });
                                  })
                                  .on('close', () => {
                                      console.log('close')
                                      event.sender.send('serialport', { type: 'closed' });
                                  })
                                  .on('error', (error) => {
                                      console.log('error')
                                      console.error(error);
                                      event.sender.send('serialport', { type: 'error', payload: { message: error.message } });
                                  })
                                  .on('data', (data) => {
                                      console.log("data received")
                                      console.log(data)
                                      console.log("data received finished")
                                      event.sender.send('serialport', { type: 'data', payload: data });
                                  });
  
                              if (process.argv.includes('--serialport-mock')) {
                                  global.classKeySerialPort = classKeySerialPort;
                              }
                              return;
                          }
                      }
                      console.log('device not found')
                      event.sender.send('serialport', { type: 'error', payload: { message: 'device not found' } });
                  
              }).catch((error) => {
                event.sender.send('serialport', { type: 'error', payload: { message: error.message } });
              });;
              break;
          case 'close':
              if (classKeySerialPort && classKeySerialPort.isOpen) {
                  classKeySerialPort.close();
              }
              break;
          case 'write':
              if (classKeySerialPort && classKeySerialPort.isOpen) {
                  var writeBuffer = Buffer.from(data.payload);
                  classKeySerialPort.write(writeBuffer, function (err, result) {
                      if (err) {
                          console.log('Error while sending message : ' + err);
                      }
                      if (result) {
                          console.log('Response received after sending message : ' + result);
                      }
                  })
              }
              break;
              default :
      }
  });
  