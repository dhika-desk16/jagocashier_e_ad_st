import {
    app,
    BrowserWindow,
    ipcMain,
    safeStorage,
} from 'electron';

import { randomUUID } from 'node:crypto';
import { readFile, writeFile, unlink } from 'node:fs/promises';
import * as path from 'node:path';

function createWindow(): void {
    const mainWindow = new BrowserWindow({
        width: 1440,
        height: 900,
        minWidth: 1024,
        minHeight: 700,
        title: 'JagoCashier',
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false,
            sandbox: true,
        },
    });

    if (!app.isPackaged) {
        mainWindow.loadURL('http://127.0.0.1:5173');
    } else {
        mainWindow.loadFile(
            path.join(__dirname, '../dist/index.html')
        );
    }
}

app.whenReady().then(() => {
    createWindow();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});


const sessionPath = () =>
    path.join(app.getPath('userData'), 'auth-session.enc');

const devicePath = () =>
    path.join(app.getPath('userData'), 'device-id.txt');

ipcMain.handle('auth:get-device-id', async () => {
    try {
        return await readFile(devicePath(), 'utf-8');
    } catch {
        const deviceId = randomUUID();

        await writeFile(devicePath(), deviceId, {
            encoding: 'utf-8',
            mode: 0o600,
        });

        return deviceId;
    }
});

ipcMain.handle('auth:get-session', async () => {
    try {
        if (!safeStorage.isEncryptionAvailable()) {
            throw new Error('Secure storage is unavailable.');
        }

        const encrypted = await readFile(sessionPath());

        return JSON.parse(
            safeStorage.decryptString(encrypted)
        );
    } catch (error) {
        if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
            return null;
        }

        throw error;
    }
});

ipcMain.handle('auth:save-session', async (_event, session) => {
    if (!safeStorage.isEncryptionAvailable()) {
        throw new Error('Secure storage is unavailable.');
    }

    const encrypted = safeStorage.encryptString(
        JSON.stringify(session)
    );

    await writeFile(sessionPath(), encrypted, {
        mode: 0o600,
    });

    return true;
});

ipcMain.handle('auth:clear-session', async () => {
    try {
        await unlink(sessionPath());
    } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
            throw error;
        }
    }

    return true;
});