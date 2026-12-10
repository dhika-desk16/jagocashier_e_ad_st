import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('desktop', {
    platform: process.platform,

    auth: {
        getDeviceId: () =>
            ipcRenderer.invoke('auth:get-device-id'),

        getSession: () =>
            ipcRenderer.invoke('auth:get-session'),

        saveSession: (session: unknown) =>
            ipcRenderer.invoke('auth:save-session', session),

        clearSession: () =>
            ipcRenderer.invoke('auth:clear-session'),
    },

    printing: {
        printReceipt: (html: string) =>
            ipcRenderer.invoke('printing:receipt', html),
    },
});