const { contextBridge, ipcRenderer } = require('electron');

// renderer に公開する API を最小限に絞る
contextBridge.exposeInMainWorld('api', {
    getInfo: () => ipcRenderer.invoke('app:getInfo'),
});
