<div align="center">

<img src="docs/logo.png" alt="GravityHUD Logo" width="108" />

# GravityHUD

**A lightweight, zero-dependency Windows title-bar HUD for Google Antigravity.**  
Live `5h` / `Weekly` quota tracking, **Codex Ultra-inspired Violet Stardust Live Run Mode** with clickable Cumulative Climb ↔ QRS ECG waveforms, auto-peek Settlement Receipts, time-pacing markers, spring-physics popovers, 6-language & 6-currency localization, and automatic Windows theme sync — natively docked to your Antigravity window.

![Platform](https://img.shields.io/badge/Platform-Windows%2010%20%2F%2011-0078D6?style=flat-square&logo=windows)
![PowerShell](https://img.shields.io/badge/PowerShell-5.1%2B%20WPF-5391FE?style=flat-square&logo=powershell)
![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?style=flat-square&logo=nodedotjs)
![Zero Dependencies](https://img.shields.io/badge/Dependencies-Zero-10B981?style=flat-square)
![Live Run HUD](https://img.shields.io/badge/Live%20Run-Ultra%20Stardust%20%2B%20ECG-8B5CF6?style=flat-square)
![i18n](https://img.shields.io/badge/Locales-6%20Languages%20%26%20Currencies-0EA5E9?style=flat-square)
![License](https://img.shields.io/badge/License-MIT-64748B?style=flat-square)

<br />

<table>
  <tr>
    <td align="center" width="50%">
      <img src="docs/overview-light.png" alt="GravityHUD White-Jade Light Theme" width="360" /><br />
      <sub><b>White-Jade Light</b> · Frosted translucent glass & live floating delta</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/overview-dark.png" alt="GravityHUD Obsidian Dark Theme" width="360" /><br />
      <sub><b>Obsidian Dark</b> · Auto-syncs with Windows Dark Mode</sub>
    </td>
  </tr>
</table>

</div>

---

## Why GravityHUD?

During long agentic coding sessions in **Google Antigravity**, `5h` rolling quotas, `Weekly` pools, and real-time token burn rates are easy to lose sight of until you hit a rate limit. **GravityHUD** docks a native WPF glass pill directly onto Antigravity's title bar so you can read your pace, remaining quota, and estimated API-equivalent spend at a glance — **with zero external plugins, zero build step, zero focus stealing, and zero background console flashing.**

---

## Visual UI Walkthrough

### 1. Compact Title-Bar Pill (Light & Dark)

Always docked to Antigravity's top-right title bar via native Win32 window ownership (`GWL_HWNDPARENT`), taking minimal space and never stealing focus (`WS_EX_NOACTIVATE`):

<table>
  <tr>
    <td align="center" width="50%">
      <img src="docs/pill-light.png" alt="Compact Title-Bar Pill - Light Theme" width="340" /><br />
      <sub><b>White-Jade Light Pill</b></sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/pill-dark.png" alt="Compact Title-Bar Pill - Dark Theme" width="340" /><br />
      <sub><b>Obsidian Dark Pill</b></sub>
    </td>
  </tr>
</table>

### 2. Living Pulse Dot & Zero-Shift Floating Delta

When a new model turn finishes, the status dot breathes with a soft radar halo and a localized delta badge (`+$0.05` in currency views, `+18.2K` / `+18.2万` in token views) drifts upward from **directly above the number** inside a `0×0` overlay `Canvas` — so the pill **never expands, shrinks, or jitters**:

<p align="center">
  <img src="docs/pill-delta-pulse.png" alt="Live Floating Delta Badge and Radar Pulse Halo" width="380" /><br />
  <sub><b>Live Telemetry in Action</b>: pulsing radar halo + floating <code>+$0.05</code> badge + slate <code>5h</code> tick (safe pace) + amber <code>Wk</code> tick (burning ahead)</sub>
</p>

- **Time-Pacing Markers (`1.5×9px` hairline ticks)**:
  - **Bar to the right of the tick** (slate/light tick, e.g. `5h` at `61%` above): You have more quota left than time left — comfortable pace.
  - **Bar to the left of the tick** (amber tick `#D97706`, e.g. `Wk` at `76%` above): You are burning faster than the linear time window — heads-up before you run dry.

### 3. Live Run Mode — Ultra Violet Stardust & Dual Waveform

When an Antigravity turn starts running, the pill elastically morphs into **Live Run Mode**: a royal-blue → electric-violet gradient glass pill with `1px` top specular highlight, 18 parallax white stardust micro-streaks drifting right-to-left (with soft edge-fade masks), smooth count-up token & spend tweening, and a **clickable 20fps waveform** that toggles instantly between **Cumulative Climb** and **QRS ECG Pulse** (click either preview below to watch the live MP4 capture):

<table>
  <tr>
    <td align="center" width="50%">
      <a href="docs/demo-work-ecg.mp4"><img src="docs/work-running-ecg.png" alt="Live Run Mode - Ultra Stardust + QRS ECG Pulse" width="350" /></a><br />
      <sub><b>Ultra Stardust · QRS ECG Pulse</b> (<a href="docs/demo-work-ecg.mp4">▶ Watch 6s MP4</a>)</sub>
    </td>
    <td align="center" width="50%">
      <a href="docs/demo-work-climb.mp4"><img src="docs/work-running-climb.png" alt="Live Run Mode - Ultra Stardust + Cumulative Climb" width="350" /></a><br />
      <sub><b>Ultra Stardust · Cumulative Climb</b> (<a href="docs/demo-work-climb.mp4">▶ Watch 4s MP4</a>)</sub>
    </td>
  </tr>
</table>

When a multi-step turn (`≥ 2` steps) finishes, the pill smoothly transitions to **Settlement Mode** for `15s` with an auto-peek translucent **Run Settlement Receipt** (`5s` peek, `BackEase` spring bounce). Hovering the pill or receipt focuses it to full opacity and **slows the countdown bar to `0.2x`** (shifting the bar to a luminous **amber-gold shimmer**), then seamlessly morphs back to the default quota pill:

<table>
  <tr>
    <td align="center" width="50%">
      <img src="docs/work-settled-climb.png" alt="Run Settlement Receipt - Cumulative Climb & Amber Slow-Mo Bar" width="340" /><br />
      <sub><b>Settlement · Cumulative Climb</b> (note the amber-gold <code>0.2x</code> hover slow-mo bar)</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/work-settled-ecg.png" alt="Run Settlement Receipt - Frozen QRS ECG Replay" width="310" /><br />
      <sub><b>Settlement · Frozen QRS ECG Replay</b> (click waveform to toggle view)</sub>
    </td>
  </tr>
</table>

<p align="center">
  <img src="docs/work-settled-zh.png" alt="Localized Chinese Settlement Receipt" width="340" /><br />
  <sub><b>Localized Settlement Receipt (<code>zh-CN</code>)</b>: full currency, unit (<code>万</code>), and cache savings localization</sub>
</p>

### 4. Interactive Hover Popover Card

Hovering over the default pill opens an interactive WPF `Popup` with **`BackEase` spring overshoot** on open, anticipation pull-back on close, and `1px` Linear/Raycast top specular glass rims:

<table>
  <tr>
    <td align="center" width="50%">
      <img src="docs/card-light.png" alt="Expanded Popover Card - Light Theme" width="340" /><br />
      <sub><b>Light Popover Card</b></sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/card-dark.png" alt="Expanded Popover Card - Dark Theme" width="340" /><br />
      <sub><b>Dark Popover Card</b></sub>
    </td>
  </tr>
</table>

| Card Region | Design Detail |
| :--- | :--- |
| **Header & Model Pill** | Displays the active model tag (e.g., `gemini-4-neon-high`) auto-detected from recent transcripts. |
| **Dual Model-Pool Bars** | Tracks both **Gemini Models** and **Claude and GPT models** across `5h` & `Weekly` pools; hover any row to reveal the exact local reset clock & pace delta. |
| **Interactive Donut Chart** | Vector rounded-cap arcs breaking down **Cache Hit** (emerald), **Input** (blue), and **Output** (violet) with **bidirectional radial-scaling Donut ↔ Legend hover**. |
| **Interactive 7-Day Sparkline** | Hover any of the 7 daily bars to lift it and open a floating dark callout bubble with that day's date, token volume, and localized spend. |
| **Spend & Cache Savings** | Shows API-equivalent total spend (`Est. Total $24.61`) right next to how much prompt caching saved you (`Saved $110.6`). |

### 5. Right-Click Menu & 6-Locale i18n

Right-click anywhere on the pill for instant controls — including **0ms live switching** across 6 languages & currencies, `Auto / Light / Dark` theme sync, `<15% / 100%` quota alerts, and one-click Windows startup:

<p align="center">
  <img src="docs/context-menu-i18n.png" alt="Right-Click Context Menu with 6-Language Submenu" width="480" /><br />
  <sub><b>Context Menu & Language Submenu</b>: instant UI translation, token unit adaptation (<code>M/K</code> ↔ <code>万/亿</code>), and native currency conversion</sub>
</p>

| Locale Option | Code | Currency | Format Example | Token Units |
| :--- | :---: | :---: | :---: | :---: |
| **简体中文 (CNY ¥)** | `zh-CN` | Chinese Yuan | `¥25.52` | `万 / 亿` |
| **繁體中文 (TWD NT$)** | `zh-TW` | New Taiwan Dollar | `NT$114` | `萬 / 億` |
| **English (USD $)** | `en-US` | US Dollar | `$3.52` | `K / M / B` |
| **English (EUR €)** | `en-EU` | Euro | `€3.24` | `K / M / B` |
| **日本語 (JPY ¥)** | `ja-JP` | Japanese Yen | `¥535` | `万 / 億` |
| **한국어 (KRW ₩)** | `ko-KR` | South Korean Won | `₩4,860` | `K / M / B` |

> First launch automatically detects your Windows display language (`CurrentUICulture`) and Windows Light/Dark theme (`AppsUseLightTheme`).

---

## Architecture & Zero-Flash Data Flow

GravityHUD requires **no third-party Antigravity plugins**. It queries `5h` quota directly from Antigravity's local Language Server via native Node `fetch`, and only invokes `agy.exe` rarely for `Weekly` quota:

```mermaid
flowchart LR
    A["overlay.ps1\n(WPF UI · STA Thread)"] -->|"Zero-process check\nevery 3s (FileInfo)"| B["transcript.jsonl\nChanged or 8m idle?"]
    B -->|"Yes"| C["fetch-state.mjs\n(Hidden Node Worker)"]
    C -->|"1. Incremental scan\n(token-cache.json)"| D["Tokens · 7d Sparkline\nRaw USD Costs"]
    C -->|"2. Built-in Local RPC\n(Zero plugin, zero flash)"| E["Antigravity LS\n→ 5h Live Quota"]
    C -->|"3. Only on startup,\nevery 2h, or --force"| F["agy.exe -p /usage\n→ Weekly Quota"]
    D --> G["last-state.json\n& JSON stdout"]
    E --> G
    F --> G
    G -->|"Instant i18n/FX &\nWPF Animations"| A
```

---

## Requirements

- **OS**: Windows 10 / Windows 11 (uses built-in Windows PowerShell 5.1 + WPF)
- **Runtime**: [Node.js](https://nodejs.org/) v18+ available in `PATH`
- **Target App**: Google Antigravity desktop client
- **Optional (for `Weekly` quota)**: `agy` CLI installed at `%LOCALAPPDATA%\agy\bin\agy.exe` and authenticated once

---

## Quick Start

1. **Clone the repository**:
   ```powershell
   git clone https://github.com/yihe-csu/GravityHUD.git
   cd GravityHUD
   ```
2. **Launch silently** (no console window):
   Double-click **`start_overlay.vbs`**, or run:
   ```powershell
   wscript.exe //B //NoLogo ".\start_overlay.vbs"
   ```
   > Double-clicking `start_overlay.vbs` again cleanly reloads any running instance.
3. **Optional — Enable Auto-Start**:
   Right-click the pill → **Start with Windows** (creates a shortcut in your user `Startup` folder; no Administrator privileges required).
4. **Stop the overlay**:
   Right-click the pill → **Exit Overlay**, or run **`stop_overlay.cmd`**.

---

## Controls & Interactions

| Action | Behavior |
| :--- | :--- |
| **Hover Pill** | Opens the interactive frosted popover with `BackEase` spring animation (or re-expands & slows the Settlement Receipt to `0.2x` during settlement) |
| **Click Live Waveform** | Toggles between **Cumulative Climb** and **QRS ECG Pulse** (with a brief corner mode badge) |
| **Hover Donut / Legend / Bars** | Bidirectional radial arc scaling, floating 7-day sparkline callout, and exact local reset time + pace delta |
| **Left-Click Left Number** | Cycles 5 display modes (`total` → `today` → `costToday` → `costTotal` → `session`) |
| **Left-Click & Drag** | Repositions the pill relative to Antigravity's top-right corner (auto-saved) |
| **Right-Click Pill** | Refresh / Display Mode / Language / Theme (`Auto/Light/Dark`) / Live Run Mode / Quota Alerts / Start with Windows / Reset Position / Exit |

---

## Configuration, Proxy & Custom Pricing

All preferences are saved locally in `overlay-config.json` (git-ignored). Copy `overlay-config.example.json` to customize any setting:

```json
{
  "offsetRight": 148.0,
  "offsetTop": -1.0,
  "theme": "auto",
  "tokenView": "total",
  "lang": "en-US",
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

- **Custom Exchange Rate**: Set `"exchangeRate"` to any positive number (per `1 USD`) to override the built-in rate for your active currency (`0` uses defaults: `USD 1.0`, `CNY 7.25`, `TWD 32.5`, `EUR 0.92`, `JPY 152`, `KRW 1380`).
- **Custom Model Pricing**: Edit `"pricing"` (USD per 1M tokens); `fetch-state.mjs` automatically invalidates `token-cache.json` whenever pricing changes.
- **Proxy Resolution Order** (for `agy.exe`): `AG_PULSE_PROXY` env → `HTTPS_PROXY` / `HTTP_PROXY` env → `"proxy"` in `overlay-config.json`. Localhost (`localhost,127.0.0.1,::1`) is always bypassed via `NO_PROXY`.

> **Note**: Cost figures are informational API-equivalent estimates to make token usage intuitive and do not represent official Antigravity subscription billing.

---

## Project Structure

```text
GravityHUD/
├── docs/
│   ├── logo.png                 # GravityHUD transparent 512×512 app icon
│   ├── overview-light.png       # Full light theme showcase (pill + delta + popover)
│   ├── overview-dark.png        # Full dark theme showcase (pill + popover)
│   ├── pill-light.png           # Compact title-bar pill (light)
│   ├── pill-dark.png            # Compact title-bar pill (dark)
│   ├── pill-delta-pulse.png     # Live floating delta badge & radar pulse halo
│   ├── work-running-ecg.png     # Live Run Mode: Ultra stardust + QRS ECG pulse
│   ├── work-running-climb.png   # Live Run Mode: Ultra stardust + cumulative climb
│   ├── work-settled-climb.png   # Settlement receipt + amber 0.2x hover slow-mo bar
│   ├── work-settled-ecg.png     # Settlement receipt + frozen QRS ECG replay
│   ├── work-settled-zh.png      # Localized Chinese settlement receipt
│   ├── demo-work-ecg.mp4        # 6s video capture: Ultra stardust + QRS ECG
│   ├── demo-work-climb.mp4      # 4s video capture: Ultra stardust + cumulative climb
│   ├── card-light.png           # Expanded popover card detail (light, v1.2)
│   ├── card-dark.png            # Expanded popover card detail (dark, v1.2)
│   └── context-menu-i18n.png    # Right-click menu & 6-language submenu
├── overlay.ps1                  # WPF HUD, Ultra stardust & ECG engine, spring popovers, i18n
├── fetch-state.mjs              # Local LS RPC, live run state, transcript scanner, USD costs
├── start_overlay.vbs            # Silent background launcher & single-instance reloader
├── stop_overlay.cmd             # One-click stopper
├── overlay-config.example.json  # Configuration template (theme, lang, proxy, pricing)
├── .gitignore                   # Excludes local caches & personal config
├── LICENSE                      # MIT License
└── README.md
```

---

## Privacy & Security

- **100% Plain-Text Source**: Zero compiled binaries, zero obfuscation, zero npm packages to install.
- **100% Local & Read-Only**: Reads `~/.gemini/antigravity/brain/*/transcript.jsonl` and local Language Server status strictly on your machine. Zero telemetry or external uploads.
- **Safe Defaults**: `.gitignore` excludes `token-cache.json`, `last-state.json`, and `overlay-config.json` so personal paths, conversation IDs, and usage data are never committed.

## License

Released under the [MIT License](./LICENSE).
