const { app, BrowserWindow, ipcMain, screen } = require('electron');
const path = require('path');
const fs = require('fs');

let mainWindow;
let isDev = process.argv.includes('--dev');
let globalMouseMoveListener;
let globalMouseUpListener;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 380,
    height: 600,
    frame: false,
    transparent: true,
    hasShadow: false,
    thickFrame: false,
    backgroundColor: '#00000000',
    resizable: false,
    alwaysOnTop: true,
    skipTaskbar: false,
    show: false,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    },
  });

  mainWindow.loadFile(path.join(__dirname, 'index.html'));

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
    // 核心魔法：默认让窗口穿透点击，但将鼠标移动事件转发给网页层
    mainWindow.setIgnoreMouseEvents(true, { forward: true });
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (mainWindow === null) {
    createWindow();
  }
});

ipcMain.handle('get-position', () => {
  const configPath = path.join(app.getPath('userData'), 'position.json');
  try {
    if (fs.existsSync(configPath)) {
      return JSON.parse(fs.readFileSync(configPath, 'utf8'));
    }
  } catch (e) {
    console.error('Failed to read position:', e);
  }
  return { x: 100, y: 100 };
});

ipcMain.handle('save-position', (event, position) => {
  const configPath = path.join(app.getPath('userData'), 'position.json');
  try {
    fs.writeFileSync(configPath, JSON.stringify(position));
    return true;
  } catch (e) {
    console.error('Failed to save position:', e);
    return false;
  }
});

// 读取后端端口配置
function getBackendPort() {
  const portFile = path.join(__dirname, '..', 'data', 'backend_port.json');
  console.log('Attempting to read backend port from:', portFile);
  try {
    if (fs.existsSync(portFile)) {
      console.log('Backend port file exists');
      const portData = JSON.parse(fs.readFileSync(portFile, 'utf8'));
      console.log('Backend port data:', portData);
      const port = portData.port || 8001;
      console.log('Using backend port:', port);
      return port;
    } else {
      console.log('Backend port file does not exist, using default port 8001');
    }
  } catch (e) {
    console.error('Failed to read backend port:', e);
  }
  return 8001; // 默认端口
}

// 获取后端API基础URL
function getBackendApiUrl() {
  const port = getBackendPort();
  const apiUrl = `http://127.0.0.1:${port}/api`;
  console.log('Backend API URL:', apiUrl);
  return apiUrl;
}

ipcMain.handle('send-message', async (event, message) => {
  try {
    const apiUrl = getBackendApiUrl();
    const response = await fetch(`${apiUrl}/agent/force-push`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: message })
    });
    return await response.json();
  } catch (e) {
    console.error('Failed to send message:', e);
    return { error: 'Backend not available' };
  }
});

const http = require('http');
const https = require('https');

// 使用Node.js的http模块替代fetch
function httpGet(url) {
  return new Promise((resolve, reject) => {
    console.log('Starting HTTP GET request to:', url);
    try {
      const protocol = url.startsWith('https') ? https : http;
      const options = new URL(url);
      console.log('Request options:', options);
      
      const req = protocol.get(options, (res) => {
        console.log('Response status code:', res.statusCode);
        console.log('Response headers:', res.headers);
        
        let data = '';
        res.on('data', (chunk) => {
          console.log('Received chunk:', chunk.length, 'bytes');
          data += chunk;
        });
        res.on('end', () => {
          console.log('Response ended, total data:', data.length, 'bytes');
          console.log('Response data:', data);
          try {
            const result = JSON.parse(data);
            console.log('Parsed JSON:', result);
            resolve(result);
          } catch (e) {
            console.error('Failed to parse JSON:', e);
            reject(new Error('Failed to parse JSON response'));
          }
        });
      });
      
      req.on('error', (e) => {
        console.error('Request error:', e);
        reject(e);
      });
      
      req.on('timeout', () => {
        console.error('Request timeout');
        req.destroy();
        reject(new Error('Request timeout'));
      });
      
      req.setTimeout(5000); // 5秒超时
      req.end();
    } catch (e) {
      console.error('Error creating request:', e);
      reject(e);
    }
  });
}

ipcMain.handle('get-agent-status', async () => {
  try {
    const apiUrl = getBackendApiUrl();
    const statusUrl = `${apiUrl}/agent/status`;
    console.log('Fetching agent status from:', statusUrl);
    const data = await httpGet(statusUrl);
    console.log('Response data:', data);
    return data;
  } catch (e) {
    console.error('Error fetching agent status:', e.message);
    console.error('Error details:', e);
    return { state: 'disconnected' };
  }
});

ipcMain.handle('get-messages', async () => {
  try {
    const apiUrl = getBackendApiUrl();
    const response = await fetch(`${apiUrl}/messages`);
    return await response.json();
  } catch (e) {
    return [];
  }
});

ipcMain.handle('get-thought-chain', async () => {
  try {
    const apiUrl = getBackendApiUrl();
    const response = await fetch(`${apiUrl}/thought-chain`);
    return await response.json();
  } catch (e) {
    return [];
  }
});

ipcMain.handle('send-to-agent', async (event, content) => {
  try {
    const apiUrl = getBackendApiUrl();
    const response = await fetch(`${apiUrl}/agent/force-push`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content })
    });
    return await response.json();
  } catch (e) {
    return { error: 'Backend not available' };
  }
});



ipcMain.handle('get-window-position', () => {
  if (mainWindow) {
    const [x, y] = mainWindow.getPosition();
    return { x, y };
  }
  return { x: 100, y: 100 };
});

ipcMain.handle('set-window-position', (event, x, y) => {
  if (mainWindow) {
    mainWindow.setPosition(x, y);
  }
  return true;
});

ipcMain.handle('resize-window', (event, width, height) => {
  if (mainWindow) {
    mainWindow.setSize(width, height);
  }
  return true;
});

ipcMain.on('set-ignore-mouse-events', (event, ignore) => {
  if (mainWindow) {
    if (ignore) {
      mainWindow.setIgnoreMouseEvents(true, { forward: true });
    } else {
      mainWindow.setIgnoreMouseEvents(false);
    }
  }
});