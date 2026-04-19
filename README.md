# 🐱 CatInCup Desktop Pet Widget

**CatInCup** 是一款基于 Electron 开发的轻量级桌面宠物助手挂件。它是 CatInCup 生态系统的桌面交互入口，旨在为你提供一个触手可及的 AI 助手界面。

![CatInCup Widget](./pictures/widget.png)


---

## ✨ 核心特性

* **极简透明 UI**：采用圆形化设计，完美融入桌面，不留任何死板的窗口边界。
* **智能交互体验**：
    * **动态气泡通知**：实时显示主 Agent 的思考、信息历史。
    * **对话式窗口**：点击猫咪即可唤起简约的输入框，直接向你的 AI 助手下达指令。
* **原生级悬浮感**：
    * **智能穿透**：通过 `setIgnoreMouseEvents` 实现像素级点击穿透，透明区域不遮挡桌面操作。
    * **手搓平滑拖拽**：避开原生标题栏限制，支持在屏幕任何位置自由穿梭。
    * **置顶显示**：始终处于最前方，随时待命。
* **状态同步**：实时通过后端 API 跟踪 Agent 状态，猫咪会通过状态灯反馈其工作状态。

---

## 🛠️ 技术栈

* **框架**：[Electron 28.0.0](https://www.electronjs.org/)
* **渲染层**：原生 HTML5 / CSS3 / JavaScript (Vanilla JS)
* **通信**：通过 `contextBridge` 与 `ipcMain/ipcRenderer` 实现安全的跨进程通信。
* **数据持久化**：本地存储挂件位置信息，下次启动自动恢复。

---

## 🚀 快速启动

### 环境要求
* [Node.js](https://nodejs.org/) (建议 v18+)
* 运行中的 CatInCup 后端服务（默认监听 `http://localhost:8001`）

### 安装与运行
1.  **克隆或下载本仓库到 CatInCup 根目录下**
2.  **安装依赖**（确保您在 widget 文件夹中运行）：
    ```bash
    npm install
    ```
3.  **启动挂件**：
    ```bash
    npm start
    ```

## 🖱️ 交互说明

* **拖动**：左键长按猫咪并移动，可将其放置在桌面任何角落。
* **提问**：单击猫咪打开对话框，输入内容后回车发送给 Agent。
* **关闭对话框**：再次点击猫咪图标后即可关闭。

---

## 🔌 API 交互

挂件默认与以下后端接口通信：
* `GET /api/agent/status`：获取 Agent 当前状态（待机/处理中）。
* `GET /api/messages`：获取最新产生的消息气泡。
* `POST /api/agent/force-push`：推送用户输入的指令。

---

## 📝 许可证

本项目采用 MIT 许可证。