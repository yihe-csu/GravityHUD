<div align="center">

<img src="docs/logo.png" alt="GravityHUD Logo" width="108" />

# GravityHUD

**专为 Google Antigravity 打造的轻量、零依赖、零侵入 Windows 标题栏悬浮 HUD。**  
实时追踪 `5h` / `周` 额度与时间配速刻度、**Codex Ultra 风格紫光星尘实时运行态**（可点击切换累计爬升 / QRS 心电脉冲）、多步任务自动弹出结算小票、微反弹交互卡片、6 语言 6 币种零延迟切换与 Windows 深浅色主题自动同步——原生吸附于 Antigravity 标题栏。

[English](README.md) | **简体中文**

![Version](https://img.shields.io/badge/Version-v1.3.0-6366F1?style=flat-square)
![Platform](https://img.shields.io/badge/Platform-Windows%2010%20%2F%2011-0078D6?style=flat-square&logo=windows)
![PowerShell](https://img.shields.io/badge/PowerShell-5.1%2B%20WPF-5391FE?style=flat-square&logo=powershell)
![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?style=flat-square&logo=nodedotjs)
![Zero Dependencies](https://img.shields.io/badge/Dependencies-Zero-10B981?style=flat-square)
![Live Run HUD](https://img.shields.io/badge/Live%20Run-8%20Skins%20%2B%20ECG-8B5CF6?style=flat-square)
![i18n](https://img.shields.io/badge/Locales-6%20Languages%20%26%20Currencies-0EA5E9?style=flat-square)
![License](https://img.shields.io/badge/License-MIT-64748B?style=flat-square)

<br />

[核心能力](#核心能力速览) · [界面与交互预览](#界面与交互预览) · [架构与数据流](#架构与零闪烁数据流) · [快速上手](#快速上手) · [自定义配置](#自定义配置代理与单价) · [常见问题](#常见问题与排错) · [隐私与边界](#零侵入边界与隐私安全)

<br />

<table>
  <tr>
    <td align="center" width="50%">
      <img src="docs/overview-light.png" alt="GravityHUD 浅色磨砂主题" width="360" /><br />
      <sub><b>玉白浅色主题</b> · 磨砂玻璃质感与无抖动浮动增量</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/overview-dark.png" alt="GravityHUD 深色曜石主题" width="360" /><br />
      <sub><b>曜石深色主题</b> · 自动跟随 Windows 系统深浅色</sub>
    </td>
  </tr>
</table>

</div>

---

## 核心能力速览

在 **Google Antigravity** 进行长时间 Agent 编程时，`5h` 滚动限额、每周配额和单轮 Token 消耗往往不知不觉就触顶。**GravityHUD**（`v1.3.0`）直接将一枚原生 WPF 玻璃胶囊吸附在 Antigravity 标题栏上，**零改包、零 CDP 调试端口、零前端注入、零外部插件依赖、无需编译**，抬眼即见全局状态。

| 核心能力 | 功能说明 |
| :--- | :--- |
| **零侵入原生窗口吸附** | 纯 Win32 窗口归属（`GWL_HWNDPARENT` + `WS_EX_NOACTIVATE`）贴合标题栏。**绝不解包/篡改官方应用、不开启 CDP、不注入 DOM/JS、不碰 `state.vscdb`、不抢键盘焦点**。 |
| **8 款工作模式皮肤（6 经典 + 2 动态）** | 右键 `0ms` 实时切换：**Ultra 紫光星尘**、**北极极光**、**极简液态玻璃**、**赛博示波器**、**熔岩超频**、**深海声呐**，以及两套数据驱动动态主题：**成本温度自适应**（按本轮花费自动从极光 → Ultra 紫 → 熔岩升温）与**曲速引擎**（Token 爆发时星尘拉长成曲速光轨并 3.2x 加速）。 |
| **默认面板 · 额度气压计** | 默认待机态专属氛围反馈（可开关）：5h 剩余 `>50%` 保持纯净玉白/曜石，`20%–50%` 泛起暖琥珀微光描边，`≤20%` 切换绯红预警光晕，余光即可感知余量。 |
| **20fps 可点击双波形引擎** | 运行或结算期间点击波形框，随时在 **累计爬升曲线（Climb）** 与 **QRS 心电脉冲（ECG）** 之间切换，左上角附带轻量化模式角标回显。 |
| **自动弹出结算小票** | 多步任务（`≥ 2` 步）结束后自动弹出一张半透明结算小票（`5s` 预览 + `BackEase` 微反弹动效），支持冻结波形回放、峰值步消耗、缓存节省金额；悬停胶囊或小票时 15s 倒计时条切为**琥珀金 `0.2x` 慢放**。 |
| **双模型池配额与配速刻度** | 同时追踪 **Gemini** 与 **Claude / GPT** 的 `5h` 与 `周` 额度；进度条内置 `1.5×9px` 时间配速刻度线，一眼判断消耗速度是否超前。 |
| **微反弹交互总览卡片** | 鼠标悬停胶囊展开磨砂卡片：支持**圆环 ↔ 图例双向径向缩放联动**、7 日柱状图悬浮气泡、进度条行悬停显示精确重置时刻与配速差值，以及等效 API 费用与缓存省钱统计。 |
| **6 语言 6 币种 0ms 切换** | 支持简体中文、繁體中文、English (USD/EUR)、日本語、한국어 实时切换，自动适配 `万/亿` ↔ `K/M/B` 与汇率换算，首次启动自动跟随 Windows 语言与深浅色主题。 |

---

## 界面与交互预览

### 1. 紧凑标题栏胶囊（浅色 & 深色）

通过 Win32 原生窗口归属稳固贴合于 Antigravity 右上角标题栏，最小化或关闭 Antigravity 时自动隐藏：

<table>
  <tr>
    <td align="center" width="50%">
      <img src="docs/pill-light.png" alt="浅色紧凑胶囊" width="340" /><br />
      <sub><b>玉白浅色胶囊</b></sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/pill-dark.png" alt="深色紧凑胶囊" width="340" /><br />
      <sub><b>曜石深色胶囊</b></sub>
    </td>
  </tr>
</table>

### 2. 呼吸脉冲点与零抖动浮动增量

每次模型完成响应时，左侧指示灯泛起柔和雷达波纹，本地化增量徽章（如 `+$0.05`、`+18.2万`）在 `0×0` 悬浮层中从数字正上方轻盈上浮——**胶囊宽度全程纹丝不动，绝不抖动**：

<p align="center">
  <img src="docs/pill-delta-pulse.png" alt="浮动增量徽章与雷达脉冲" width="380" /><br />
  <sub><b>实时遥测效果</b>：呼吸雷达光晕 + 浮动 <code>+$0.05</code> 徽章 + 灰蓝 <code>5h</code> 安全刻度 + 琥珀色 <code>Wk</code> 超前预警刻度</sub>
</p>

- **时间配速刻度（`1.5×9px` 细竖线）**：
  - **进度条在刻度线右侧**（灰蓝/浅色刻度）：剩余额度大于剩余时间，节奏宽裕。
  - **进度条在刻度线左侧**（琥珀色 `#D97706` 刻度）：当前消耗速度已快于线性时间窗口，提前预警避免触顶。

### 3. 实时工作模式 — Ultra 紫光星尘 & 双波形 + 结算小票

当 Antigravity 开始执行对话任务，胶囊以两阶段弹性形变进入 **Ultra 紫光星尘运行态**；点击波形区即可在 **QRS 心电脉冲** 与 **累计爬升曲线** 间即时切换（点击下方两张封面图可直接查看实录 MP4 视频）：

<table>
  <tr>
    <td align="center" width="50%">
      <a href="docs/demo-work-ecg.mp4"><img src="docs/work-running-ecg.png" alt="Ultra 紫光运行态 - QRS 心电脉冲" width="350" /></a><br />
      <sub><b>Ultra 紫光 · QRS 心电脉冲</b>（<a href="docs/demo-work-ecg.mp4">▶ 查看 6s 实录视频</a>）</sub>
    </td>
    <td align="center" width="50%">
      <a href="docs/demo-work-climb.mp4"><img src="docs/work-running-climb.png" alt="Ultra 紫光运行态 - 累计爬升曲线" width="350" /></a><br />
      <sub><b>Ultra 紫光 · 累计爬升曲线</b>（<a href="docs/demo-work-climb.mp4">▶ 查看 4s 实录视频</a>）</sub>
    </td>
  </tr>
</table>

多步任务（`≥ 2` 步）完成后，胶囊平滑切入 `15s` **结算态**并自动展开半透明 **本轮任务结算小票**（`5s` 后自动收回，鼠标移入可重新展开、不透明度聚焦至 `0.99`，同时底部倒计时条切换为**琥珀金 `0.2x` 慢放**）：

<table>
  <tr>
    <td align="center" width="50%">
      <img src="docs/work-settled-climb.png" alt="结算态与琥珀金慢放倒计时条" width="340" /><br />
      <sub><b>结算态 · 累计爬升</b>（留意顶部胶囊底部的琥珀金 <code>0.2x</code> 悬停减速条）</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/work-settled-ecg.png" alt="结算小票 - 心电脉冲回放" width="310" /><br />
      <sub><b>结算态 · 冻结心电回放</b>（点击小票内波形同样支持切换）</sub>
    </td>
  </tr>
</table>

<p align="center">
  <img src="docs/work-settled-zh.png" alt="简体中文结算小票" width="340" /><br />
  <sub><b>简体中文结算小票（<code>zh-CN</code>）</b>：完整汉化、人民币换算、<code>万</code> 单位与缓存省钱一目了然</sub>
</p>

### 4. 微反弹交互总览卡片

鼠标悬停默认胶囊，以 **`BackEase` 微反弹动效** 弹出磨砂总览卡片，顶部附带 Linear/Raycast 风格 `1px` 镜面高光脊线：

<table>
  <tr>
    <td align="center" width="50%">
      <img src="docs/card-light.png" alt="浅色交互总览卡" width="340" /><br />
      <sub><b>浅色总览卡片</b></sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/card-dark.png" alt="深色交互总览卡" width="340" /><br />
      <sub><b>深色总览卡片</b></sub>
    </td>
  </tr>
</table>

| 卡片区域 | 交互与设计细节 |
| :--- | :--- |
| **标题与模型标签** | 自动识别当前活跃模型（如 `gemini-4-neon-high`）。 |
| **双模型池进度条** | 并列展示 **Gemini Models** 与 **Claude and GPT models** 的 `5h` / `周` 额度；悬停任意行即可查看精确本地重置时刻与配速差值。 |
| **交互式环形占比图** | 矢量圆角分段展示 **缓存命中**（翠绿）、**输入**（蓝）、**输出**（紫），支持 **圆环扇区 ↔ 图例双向平滑缩放联动**。 |
| **7 日用量脉冲图** | 鼠标悬停任意一根日柱，柱体轻弹抬升并弹出悬浮气泡，显示当日日期、Token 总量与折算费用。 |
| **等效花费与缓存省钱** | 并排展示按 API 公开单价估算的累计费用与提示词缓存帮你省下的金额。 |

### 5. Fluent 右键菜单与 6 语言 6 币种

右键点击胶囊任意位置，支持 **0ms 即时切换** 6 种语言/币种、显示口径、`跟随系统 / 浅色 / 深色` 主题、实时工作模式开关、低额度提醒（`<15%` / `100%` 回满）以及开机自启：

<p align="center">
  <img src="docs/context-menu-i18n.png" alt="Fluent 右键菜单与多语言子菜单" width="480" /><br />
  <sub><b>Fluent 现代右键菜单</b>：即时翻译、Token 单位自适应（<code>M/K</code> ↔ <code>万/亿</code>）与自动汇率换算</sub>
</p>

| 语言与币种 | 代码 | 货币 | 格式示例 | Token 单位 |
| :--- | :---: | :---: | :---: | :---: |
| **简体中文 (CNY ¥)** | `zh-CN` | 人民币 | `¥25.52` | `万 / 亿` |
| **繁體中文 (TWD NT$)** | `zh-TW` | 新台币 | `NT$114` | `萬 / 億` |
| **English (USD $)** | `en-US` | 美元 | `$3.52` | `K / M / B` |
| **English (EUR €)** | `en-EU` | 欧元 | `€3.24` | `K / M / B` |
| **日本語 (JPY ¥)** | `ja-JP` | 日元 | `¥535` | `万 / 億` |
| **한국어 (KRW ₩)** | `ko-KR` | 韩元 | `₩4,860` | `K / M / B` |

---

## 架构与零闪烁数据流

GravityHUD **无需安装任何 Antigravity 第三方插件**。通过 Node 原生 `fetch` 直连本地 Antigravity Language Server 获取实时 `5h` 额度与运行状态，仅在启动、每 2 小时或手动强刷时静默调用一次 `agy.exe` 获取 `周` 额度：

```mermaid
flowchart LR
    A["overlay.ps1\n(WPF UI · STA 线程)"] -->|"零进程文件探测\n运行态 0.75s / 空闲 3s"| B["transcript.jsonl\n有变动或满 8m?"]
    B -->|"是"| C["fetch-state.mjs\n(隐藏后台 Node 进程)"]
    C -->|"1. 增量扫描\n(token-cache.json)"| D["Token · 7日柱图\n单轮指标与美元折算"]
    C -->|"2. 内置本地 RPC\n(零插件、零闪黑框)"| E["Antigravity LS\n→ 5h 实时额度与运行态"]
    C -->|"3. 仅启动/每 2h\n或手动强刷"| F["agy.exe -p /usage\n→ 每周配额"]
    D --> G["last-state.json\n& JSON 标准输出"]
    E --> G
    F --> G
    G -->|"即时多语言/汇率\n星尘与心电动画"| A
```

---

## 环境要求

- **系统**：Windows 10 / Windows 11（使用系统自带 PowerShell 5.1 + WPF）
- **运行环境**：[Node.js](https://nodejs.org/) v18+（已加入 `PATH`）
- **宿主应用**：Google Antigravity 桌面客户端
- **可选（获取每周配额）**：已安装 `%LOCALAPPDATA%\agy\bin\agy.exe` 并完成过一次登录认证

---

## 快速上手

1. **克隆仓库**：
   ```powershell
   git clone https://github.com/yihe-csu/GravityHUD.git
   cd GravityHUD
   ```
2. **静默启动**（全程无黑框）：
   直接双击 **`start_overlay.vbs`**，或在终端运行：
   ```powershell
   wscript.exe //B //NoLogo ".\start_overlay.vbs"
   ```
   > 再次双击 `start_overlay.vbs` 会自动平滑替换旧实例完成热重载。
3. **可选 — 开启开机自启**：
   右键胶囊 → 勾选 **开机自启**（在当前用户 `Startup` 目录创建快捷方式，无需管理员权限）。
4. **退出悬浮窗**：
   右键胶囊 → **退出悬浮窗**，或运行 **`stop_overlay.cmd`**。

---

## 交互操作一览

| 操作 | 效果 |
| :--- | :--- |
| **悬停胶囊** | 以 `BackEase` 微反弹动画展开交互总览卡（结算态下会重新展开小票并将 15s 倒计时减速至 `0.2x`） |
| **点击实时波形框** | 在 **累计爬升** 与 **心电脉冲** 间切换（左上角短暂显示模式角标） |
| **悬停圆环 / 图例 / 进度条** | 圆环与图例双向径向缩放、7 日柱图悬浮气泡、进度条精确本地重置时刻与配速差 |
| **左键点击左侧数字** | 循环切换 5 种主显示口径（`累计` → `今日` → `今日花费` → `累计花费` → `当前会话`） |
| **左键按住拖动** | 自由微调胶囊相对 Antigravity 右上角的位置（自动保存） |
| **右键点击胶囊** | 立即刷新 / 显示口径 / 语言 / 主题 / 实时工作模式 / 额度提醒 / 开机自启 / 重置位置 / 退出 |

---

## 自定义配置、代理与单价

个人偏好保存在本地 `overlay-config.json`（已被 `.gitignore` 忽略）。可复制 `overlay-config.example.json` 按需修改：

```json
{
  "offsetRight": 148.0,
  "offsetTop": -1.0,
  "theme": "auto",
  "tokenView": "total",
  "lang": "zh-CN",
  "notifications": true,
  "proxy": "",
  "exchangeRate": 0,
  "pricing": {
    "gemini": { "input": 1.25, "cache": 0.125, "output": 10.0 },
    "flash":  { "input": 0.15, "cache": 0.015, "output": 0.6 },
    "sonnet": { "input": 3.0,  "cache": 0.3,   "output": 15.0 },
    "opus":   { "input": 15.0, "cache": 1.5,   "output": 75.0 },
    "gpt":    { "input": 2.5,  "cache": 0.25,  "output": 10.0 }
  }
}
```

- **自定义汇率**：将 `"exchangeRate"` 设为任意正数（每 `1 USD` 对应当前币种）即可覆盖内置默认汇率（`0` 表示使用内置汇率：`USD 1.0`、`CNY 7.25`、`TWD 32.5`、`EUR 0.92`、`JPY 152`、`KRW 1380`）。
- **自定义模型单价**：修改 `"pricing"`（美元 / 百万 Token），`fetch-state.mjs` 检测到单价变动会自动重算缓存。
- **代理优先级**（仅用于 `agy.exe`）：`AG_PULSE_PROXY` 环境变量 → `HTTPS_PROXY` / `HTTP_PROXY` 环境变量 → `overlay-config.json` 中的 `"proxy"`；本地回环（`localhost,127.0.0.1,::1`）始终直连。

---

## 常见问题与排错

<details>
<summary><b>为什么周额度（Weekly）的更新时间比 5h 额度滞后？</b></summary>

`5h` 额度直连本地 Antigravity Language Server RPC，支持秒级实时刷新；但本地 LS 不返回周额度，周额度只能调用 `agy.exe -p /usage` 向云端查询，因此默认做了 **2 小时缓存** 以避免频繁启动 CLI。如需立刻同步最新周额度，右键胶囊 → **立即刷新** 即可强刷。
</details>

<details>
<summary><b>只显示 5h 额度、没有周额度，或者 agy.exe 超时怎么办？</b></summary>

1. 请确认已安装 `%LOCALAPPDATA%\agy\bin\agy.exe`（或在 `PATH` 中可用）并完成过登录。
2. 如网络环境需要代理访问 Google 接口，请在 `overlay-config.json` 中填入 `"proxy": "http://127.0.0.1:<端口>"`（或设置 `AG_PULSE_PROXY` / `HTTPS_PROXY` 环境变量）。
</details>

<details>
<summary><b>为什么单步短对话结束后没有自动弹出结算小票？</b></summary>

这是刻意做的降噪设计：仅当单轮包含 **≥ 2 步** 多步工具调用或思考时才自动弹出结算小票；1 步短对话胶囊仍会正常进入结算态，鼠标移入即可随时查看。
</details>

<details>
<summary><b>双击 <code>start_overlay.vbs</code> 没有反应怎么办？</b></summary>

1. 在 PowerShell 中运行 `node -v`，确认 Node.js 版本 ≥ v18。
2. 确认 Google Antigravity 窗口已打开且未最小化（宿主窗口关闭或最小化时，GravityHUD 会自动隐藏）。
3. 如果是通过 GitHub Download ZIP 下载的压缩包，请右键 `overlay.ps1` → **属性** → 勾选**解除锁定**（或在 PowerShell 执行 `Unblock-File .\overlay.ps1`）。
</details>

<details>
<summary><b>如何彻底卸载 GravityHUD？会改动 Antigravity 本体吗？</b></summary>

GravityHUD 从不修改 Antigravity 本体或系统注册表。右键胶囊取消勾选 **开机自启** → 点击 **退出悬浮窗**，然后直接删除 `GravityHUD` 目录即可 100% 干净卸载。
</details>

---

## 版本演进

<details open>
<summary><b>v1.3.0 — 8 套工作模式外观（含成本温度自适应 / 曲速引擎）、默认面板额度气压计与运行秒表修复（当前版本）</b></summary>

- 新增 **8 套工作模式皮肤**（右键 `工作模式外观 ▸` 支持运行态 `0ms` 实时预览、6 语言本地化，配置保存于 `workTheme`）：
  - **2 套智能动态主题**：**成本温度自适应**（`<$0.15` 北极极光 → `$0.15–$0.70` Ultra 紫光 → `≥$0.70` 熔岩超频）与 **曲速引擎**（每逢 Token 步进脉冲星尘拉长并 3.2x 加速疾驰）。
  - **6 套经典皮肤**：**Ultra 紫光星尘**、**北极极光**、**极简液态玻璃**、**赛博示波器**、**熔岩超频**、**深海声呐**。
- 新增 **默认面板 · 额度气压计**（右键可自由开关，配置 `quotaPressure`）：在默认待机态按 5h 剩余额度柔和呈现纯净 / 暖琥珀（`20%–50%`）/ 绯红（`≤20%`）微光边框与阴影。
- 修复运行态实时 `MM:SS` 秒表因 `[Math]::Floor` 返回 `[double]` 导致 `{0:D2}` 格式化失败的问题，并补齐进入运行态首帧即时初始化。
</details>

<details>
<summary><b>v1.2.0 — Ultra 紫光星尘运行态、双波形引擎与微反弹交互</b></summary>

- 新增 **Codex Ultra 风格紫光星尘** 运行态背景、顶部 `1px` 镜面高光与 18 颗左右羽化微拖尾星尘粒子。
- 新增 **20fps 可点击双波形**（累计爬升 ↔ QRS 心电脉冲）、平滑数字跳动与左上角模式切换角标。
- 新增多步任务 **自动弹出结算小票**（`≥ 2` 步、`5s` 预览）及 **琥珀金 `0.2x` 悬停减速倒计时条** 与 `BackEase` 微反弹开关动效。
- 全面升级主胶囊与双弹窗的 `1px` 顶部高光脊线、圆环 ↔ 图例双向径向缩放联动及行悬停精确重置时刻。
- 修复 Work 模式下切换浅/深/跟随系统主题时字色被覆盖的问题。
</details>

<details>
<summary><b>v1.0 — 标题栏悬浮 HUD 与零插件架构</b></summary>

- 原生 Win32 标题栏吸附（`GWL_HWNDPARENT` + `WS_EX_NOACTIVATE`），不抢焦点。
- 内置本地 Language Server RPC 获取 5h 额度 + `transcript.jsonl` 增量扫描 + `agy.exe` 周额度缓存。
- 时间配速刻度、呼吸脉冲点、零抖动浮动增量、7 日交互柱状图、Fluent 右键菜单与 6 语言 6 币种。
</details>

---

## 零侵入边界与隐私安全

- **零改包 · 零 CDP · 零注入**：绝不解包、修改或重签名 Antigravity 官方应用，不开启 Chrome DevTools 调试端口，不注入任何前端 JS/CSS，不读写 `state.vscdb`。
- **100% 纯文本开源**：无编译二进制文件、无混淆、无需 `npm install`。
- **100% 本地只读**：仅在本地只读解析 `~/.gemini/antigravity/brain/*/transcript.jsonl` 与本地 Language Server 状态，零遥测、零数据上报。
- **默认隐私隔离**：`.gitignore` 默认排除 `token-cache.json`、`last-state.json` 和 `overlay-config.json`，避免个人路径、会话 ID 与用量数据误提交。

## 免责声明

GravityHUD 为独立开源社区工具，与 **Google 或 Google Antigravity 官方无任何隶属或背书关系**。界面中的费用数值均按公开 API Token 单价估算，仅作直观参考，不代表官方订阅计费标准。

## 开源协议

基于 [MIT License](./LICENSE) 开源。
