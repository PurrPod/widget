const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  getPosition: () => ipcRenderer.invoke('get-position'),
  savePosition: (position) => ipcRenderer.invoke('save-position', position),
  sendMessage: (message) => ipcRenderer.invoke('send-message', message),
  sendToAgent: (content) => ipcRenderer.invoke('send-to-agent', content),
  getAgentStatus: () => ipcRenderer.invoke('get-agent-status'),
  getMessages: () => ipcRenderer.invoke('get-messages'),
  getThoughtChain: () => ipcRenderer.invoke('get-thought-chain'),
  startDrag: () => ipcRenderer.send('start-drag'),
  getWindowPosition: () => ipcRenderer.invoke('get-window-position'),
  setWindowPosition: (x, y) => ipcRenderer.invoke('set-window-position', x, y),
  resizeWindow: (w, h) => ipcRenderer.invoke('resize-window', w, h),
  setIgnoreMouseEvents: (ignore) => ipcRenderer.send('set-ignore-mouse-events', ignore)
});