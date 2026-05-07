import { app, BrowserWindow } from 'electron'
import { electronApp, optimizer } from '@electron-toolkit/utils'
import { createMainWindow, registerWindowHandlers } from './window'
import { registerAllHandlers } from './ipc'

app.setName('sweepOS')

if (process.platform === 'linux') {
  app.commandLine.appendSwitch('enable-transparent-visuals')
}

app.whenReady().then(() => {
  electronApp.setAppUserModelId('com.jpm.sweepOS')

  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  registerAllHandlers()
  registerWindowHandlers()
  createMainWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow()
    }
  })
})

app.on('window-all-closed', () => {
  app.quit()
})
