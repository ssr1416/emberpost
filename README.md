# 大雪封山怎么办 · Emberpost

大雪封了山路，邮局收到一封电报。鹿遥困在东岭，林岚还在渡口。你是山里的邮差，得先让炉火烧起来，再去接他们回家。

**[下载单文件试玩版](https://github.com/ssr1416/emberpost/raw/refs/heads/main/大雪封山怎么办_竖屏试玩.html)** · [下载源码 ZIP](https://github.com/ssr1416/emberpost/archive/refs/heads/main.zip) · [开发指南](#本地构建) · [素材授权](ASSETS.md)

<p align="center">
  <img src="release/01标题.jpg" width="30%" alt="大雪封山怎么办标题画面">
  <img src="release/03救援.jpg" width="30%" alt="雪山救援">
  <img src="release/06来信.jpg" width="30%" alt="选择收件人和邮路">
</p>

## 开始游戏

下载后用桌面浏览器打开 `大雪封山怎么办_竖屏试玩.html`。图片和声音都在文件里，可以离线玩。点击或轻触操作，竖屏体验最佳。

1. 点「先活下来」进入第一场雪。点金色行动键走到松树旁，停下就会砍柴。
2. 把柴带回邮炉，在地基上盖木屋。天冷了就回炉边取暖，或吃野莓恢复体温。
3. 跟随电报接回旅人，给居民派工。修好信号塔后，挑一封来信，备齐物资送到邮筒。回信可以在「回信册」里重读。

从 3 个短关起步，挑战 12 个远征站，或在「雪还没停」里试试能撑过几个冬日。四种工坊只能选两种，风暴来临前要给邮炉留下足够的木材。一路可收集 16 封回信。

进度保存在当前设备本地。浏览器、微信和抖音的存档彼此独立。移动或重命名 HTML、清除浏览器数据都可能导致旧存档不可见。

## 本地构建

使用 Node.js 和 npm。在项目根目录运行以下命令。只构建游戏和运行测试时，可以跳过 Electron 二进制下载。

```sh
npm ci --ignore-scripts
npm run build
npm test
```

构建会重新生成单文件试玩版、`douyin/` 和 `wechat/`。把对应目录导入抖音或微信开发者工具，需要时在本地填写自己的 AppID。再次构建会保留 AppID，其他平台配置会被覆盖。生成的平台目录不纳入 Git。

| 位置 | 用途 |
| --- | --- |
| `src/rules.js`、`src/post.js` | 生存、经营、邮路、投递和回信 |
| `src/base.js`、`src/land.js`、`src/paper.js`、`src/ui.js` | 输入、存档、场景和界面 |
| `src/web.js`、`src/douyin.js`、`build.cjs` | 浏览器适配、抖音侧边栏和三端构建 |
| `design/` | 模型、图集、音频和生成脚本 |
| `qa/` | 玩法模拟、平台接口测试和演示录制 |

要重新生成图集或录制演示，请在 macOS 或 Linux 上运行完整的 `npm ci` 安装 Electron，再执行 `npm run sprites`、`npm run icon` 或 `npm run demo`。音频生成命令为 `bash design/music.sh`，需要 Python 3。生成音频和录制视频都需要 FFmpeg，可通过环境变量 `FFMPEG` 指定路径。更新素材后重新构建。

自动化测试模拟微信、抖音接口，覆盖四种屏幕尺寸、存档恢复、事件、工坊、远征和投递。发布到小游戏平台前还需在官方开发者工具和真机上验证。截图来自脚本驱动的演示，部分营地状态为预设。

## 许可

本游戏使用 AI 进行开发和素材制作。**程序代码采用 [MIT 许可](LICENSE)，美术、音乐、音效和游戏文案保留权利**，详见[素材使用说明](ASSETS.md)。试玩 HTML 内嵌这些素材。
