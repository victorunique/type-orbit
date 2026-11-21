# Type Orbit - UI/UX Design Specification (`ui_ux_design.md`)

**Version:** 1.0  
**Status:** Approved UI/UX Specification  
**Target Product:** Type Orbit (PRD v1.0)  
**UI Language:** English Only (Content in English & Simplified Chinese)  
**Primary Platforms:** Desktop / Laptop & Tablet with Physical Keyboard

---

## 1. 核心设计哲学 (Core Design Philosophy)

Type Orbit 的界面设计围绕四项黄金准则展开：

1. **Typing First, Gaming Second（打字绝对优先，游戏克制赋能）**：
   - 在任何练习或游戏模式下，**打字文本区（Typing Viewport）必须始终占据屏幕的视觉重心（黄金居中偏上位置）**。
   - 赛车轨道（Race）与警匪追逐画布（Chase）均收束在打字区正上方的紧凑横幅（高度不超过 `120px - 140px`）内，严禁使用遮挡正文的全屏粒子特效、剧烈震屏或导致文本行跳动的动画。
2. **IME-Native Ergonomics（原生级中文输入法人体工学）**：
   - 中文打字时，用户的视觉焦点高度集中在「当前待输入汉字」与「系统输入法候选词框」之间。通过透明 `1x1px` `textarea` 实时锚定当前字符左下角坐标，使系统 IME 候选框始终贴合当前字下方 `4px` 处弹出，实现**零视线跨度**。
3. **English UI, Bilingual Typography（纯英文界面，中英双语极致排版）**：
   - 所有导航、按钮、标签、弹窗提示、排行榜表头与成就描述均采用地道、简洁的英文。
   - 练习正文根据语言动态应用专属排版规则：英文采用高辨识度等宽/半等宽打字字体，中文采用字怀饱满、笔画清晰的现代黑体，绝不把中文字体强行塞入窄英文等宽网格。
4. **Zero-Friction Local Multi-Player（零摩擦单人体验与轻量家庭多人切换）**：
   - 默认以当前活跃玩家昵称（如 `Player 1`）自动记录历史并上榜，打完即看排名，无需弹窗逼迫输入昵称；同时在顶栏与结算页提供一键切换玩家昵称入口。

---

## 2. 视觉设计系统与语义化令牌 (Design Tokens & Color System)

Type Orbit 默认采用 **Dark Theme（深空轨道暗色主题）** 以降低长时间注视屏幕的视觉疲劳，并完整支持 **Light Theme（明亮阅读主题）** 与 **System Theme**。

### 2.1 语义化色彩规范 (Semantic Color Palette)

所有颜色对比度均满足 **WCAG 2.1 AA 级（正文 >= 7:1 达到 AAA 级）**，且**绝不单纯依赖颜色传递状态**（所有正确/错误/当前字符均配合形状、背景框、下划线或悬浮角标）。

| 语义角色 (Semantic Token) | Dark Theme (Default) | Light Theme | 视觉与辅助形状编码 (Non-Color Cue) |
|---|---|---|---|
| **App Background (`--bg-app`)** | `#0B0F17` (Deep Space Slate) | `#F8FAFC` (Soft Alabaster) | 全局底色 |
| **Surface / Card (`--bg-surface`)** | `#131B2E` (Elevated Navy) | `#FFFFFF` (Pure White) | `1px` 细边框 (`#1E293B` / `#E2E8F0`) + `12px` 圆角 |
| **Primary Accent (`--accent-primary`)** | `#38BDF8` (Orbit Cyan) | `#0284C7` (Deep Sky Blue) | 高亮边框、主按钮、当前激活导航指示条 |
| **Untyped Text (`--text-untyped`)** | `#64748B` (Slate 500) | `#94A3B8` (Slate 400) | 常规字重，静止无装饰 |
| **Current Character (`--text-current`)** | `#F8FAFC` (Bright White) | `#0F172A` (Slate 900) | 底部/左侧动态光标 (`Caret`) + 柔和底色高亮块 |
| **Correct Text (`--text-correct`)** | `#34D399` (Emerald 400) | `#059669` (Emerald 600) | 已完成字符，清晰高对比 |
| **Corrected Text (`--text-corrected`)** | `#34D399` (Emerald 400) | `#059669` (Emerald 600) | 绿色文字 + 底部浅琥珀色虚线圆点（标记曾修正常态） |
| **Incorrect Text (`--text-incorrect`)** | `#FB7185` (Rose 400) | `#E11D48` (Rose 600) | 红色实心底纹块 (`rgba(244,63,94,0.22)`) + 底部波浪/实线 + **上方悬浮错字角标** |
| **Combo / Warning (`--accent-amber`)** | `#FBBF24` (Amber 400) | `#D97706` (Amber 600) | 连击倍率徽章、Survival 低时间预警 |

---

## 3. 字体与双语排版规范 (Typography & Bilingual Layout)

### 3.1 字体栈定义 (Font Stacks)
- **UI 界面字体 (`--font-ui`)**：
  `'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`（数字统一启用 `font-variant-numeric: tabular-nums`，确保倒计时与实时 WPM/CPM 跳动时宽度绝对固定、不抖动）。
- **英文打字区字体 (`--font-typing-en`)**：
  `'JetBrains Mono', 'Fira Code', 'SF Mono', Consolas, monospace`（清晰区分 `0/O`、`1/l/I`、引号与标点）。
- **中文打字区字体 (`--font-typing-zh`)**：
  `'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Noto Sans CJK SC', sans-serif`（字面舒展、标点居中或规范对齐；中文文中夹杂的英文字母与数字自动回退匹配等高无衬线/等宽字形）。

### 3.2 用户可调排版参数范围 (Customizable Typography Tokens)

| 设置项 | 可选档位 | 默认值 | 具体 CSS 映射 |
|---|---|---|---|
| **Text Size** | `Small` / `Medium` / `Large` / `Extra Large` | `Large` | `20px` / `24px` / `28px` / `32px` |
| **Line Height** | `Compact` / `Relaxed` / `Spacious` | `Relaxed` | `1.6` / `1.9` / `2.2`（预留充足行间距容纳悬浮错字角标） |
| **Text Width** | `Narrow` / `Medium` / `Wide` | `Medium` | `640px` / `820px` / `1024px` |
| **Caret Style** | `Line` (`\|`) / `Block` (`█`) / `Underline` (`_`) | `Line` | 支持平滑过渡移动 (`transition: transform 60ms ease-out`) |

---

## 4. 全局框架与导航设计 (Global App Shell & Navigation)

### 4.1 顶部导航栏 (`TopNavbar`)
桌面与平板端采用固定高度 `64px` 的水平顶部导航栏，最大内容宽度 `1280px` 居中：

```text
+--------------------------------------------------------------------------------------------------+
|  (O) Type Orbit       [ Play ]   [ Library ]   [ Leaderboard ]   [ Progress ]   [ Settings ]     |
|                                                         [Fire 7d]  [User: Player 1 v]  [Moon/Sun]|
+--------------------------------------------------------------------------------------------------+
```

- **左侧**：品牌 Logo + `Type Orbit` 标志。
- **中部**：五个一级导航项（`Play`, `Library`, `Leaderboard`, `Progress`, `Settings`），当前激活项带有底部高亮指示条与 `aria-current="page"`。
- **右侧工具区**：
  - **Streak & Daily Goal 胶囊徽章**：展示当前连续打卡天数（如 `7d Streak`）与今日目标进度环（如 `3/5 min`）。
  - **Active Player Switcher（`[User: Player 1 v]`）**：点击弹出轻量下拉框，支持一键切换已有本地玩家昵称或输入新昵称（`+ Add / Switch Player`）。
  - **Theme Toggle**：一键切换 `Dark` / `Light` / `System`。

### 4.2 练习中低干扰模式 (Low-Distraction Typing Mode)
当用户开始输入（进入 `Typing` 或 `Composing` 状态）时：
- 顶部导航栏自动降低不透明度至 `25%`（鼠标移入或按 `Esc` 暂停时立即恢复 `100%`）。
- 若处于 `Classic -> Focus` 模式，则自动隐藏实时速度、倒计时与进度条，仅保留居中打字文本区。
- 若用户在练习未完成时点击顶部导航尝试离开，弹出非阻塞式确认模态框：
  > **Leave this session?**  
  > Your current progress will not be saved as a completed result.  
  > `[ Continue Typing (Esc) ]`   `[ Leave Session ]`

---

## 5. 核心打字视口微交互规范 (In-Place Typing Viewport Micro-Interactions)

这是 Type Orbit 最核心的 UI 组件（`InPlaceTextViewport`），所有四个游戏模式均复用该组件。

### 5.1 稳定五行的视觉中心滚动 (5-Line Windowed Viewport)
- 打字文本容器固定展示 **4 到 5 行** 高度（超出部分上下平滑遮罩隐藏）。
- **视觉锚定规则**：
  - 练习刚开始时，光标位于第 1 行。
  - 当打完第 1 行进入第 2 行，光标位于第 2 行。
  - 当打完第 2 行进入第 3 行时，文本内容向上平滑滚动一行，使得**当前正在输入的行（Active Line）始终保持在视口的第 2 行位置**。
  - 这样用户既能看清上一行末尾的上下文，又能提前扫视下方 2-3 行即将输入的文字，眼球无需在屏幕上下边缘之间大幅移动。

### 5.2 字符状态与中文多字词错误悬浮角标设计

```text
   Correct           Current (IME Composing)         Multi-char Error Buffer ("家境" typed for "佳境")
  +-------+-------+ +-----------------------+       +-------+-------+
  |  渐   |  入   | | [佳]                  |       |   家  |   境  |  <-- Floating Red Error Badge (actual wrong chars)
  +-------+-------+ |  +------------------+ |       +-------+-------+
                    |  | jia              | |       |  [佳] |  [境] |  <-- Target text turns Red bg + solid underline
                    |  | 1.佳 2.家 3.加   | |       +-------+-------+
                    |  +------------------+ |
                    +-----------------------+
```

1. **输入法组合阶段（`Composing`）**：
   - 隐藏的 `1x1px` `textarea` 实时定位在当前待输入字符 `[佳]` 的左下角 `(x, y + lineHeight)`。
   - 用户敲击拼音 `jia` 时，系统输入法候选框紧贴 `[佳]` 下方自然浮现；此时 `[佳]` 保持 `Current` 状态（带有柔和脉冲底色），**绝不**将未上屏的拼音字母 `j-i-a` 判定为英文字符错误。
2. **多字词部分错误的视觉反馈（`Correct Before Continue`）**：
   - 假设目标文本为 `渐入佳境`，用户整词误选了 `渐入家境`：
     - `渐`、`入` 变为翠绿色（`Correct`）。
     - 光标停留在 `佳` 的位置；由于本次提交的剩余部分 `家境` 从 `佳` 开始出错，原文的 `佳` 和 `境` 槽位上方浮现红色小字角标 `家`、`境`（显示用户实际打错的字符），同时原文 `佳` 显示红色错误背景框与底部横线。
     - 底部状态栏与光标旁显示轻微摇晃动效（遵守 `prefers-reduced-motion`）与提示：`Press Backspace (x2) to fix mistake`。
     - 用户按第 1 次 `Backspace`，角标 `境` 消失；按第 2 次 `Backspace`，角标 `家` 消失，光标恢复干净的 `Current` 状态，等待用户重新输入正确的 `佳境`。

---

## 6. 各大页面与游戏模式界面详述 (Screen-by-Screen UI Specifications)

### 6.1 Play 首页 (`/` - Mode Selection & Quick Launch)
页面分为上下两部分：
1. **顶部快捷概览条（Today's Orbit Strip）**：
   - 左侧：**Daily Goal** 进度条（如 `Daily Goal: 4.2 / 5.0 mins`）与 **3 项 Daily Quests** 迷你勾选卡。
   - 右侧：**Recommended Next Practice** 智能推荐卡片（根据本地规则生成，例如：`Accuracy was 91% in your last session - Try a Perfect Run` + `[ Start Recommended ]` 按钮）。
2. **中部四张核心游戏模式卡片（2x2 Grid on Desktop/Tablet）**：
   - **ClassicCard**: *"Focus on accuracy, speed and rhythm."* - 快捷切换 `Time (15s/30s/60s/120s)` / `Passage` / `Custom` / `Focus`，显示当前语言下的 Personal Best (`84 WPM` / `142 CPM`)。
   - **RaceCard**: *"Race against your personal best."* - 快捷选择对手类型：`Race My Best (Ghost)` / `Race My Last` / `Target Speed`。
   - **ChallengeCard**: *"Complete missions and push your limits."* - 快捷选择子模式：`Perfect Run` / `Survival` / `Combo Rush` / `Daily Quest`。
   - **ChaseCard**: *"Type fast. Close the gap. Catch the thief."* - 快捷选择难度：`Easy` / `Normal` / `Hard` / `Expert` 及最高追缉得分。
   - 每张卡片底部均配有醒目的语言切换器（`[ EN ] / [ 简体中文 ]`）、难度选择与 **`[ Play Now ]`** 主按钮。

---

### 6.2 Classic Mode 练习界面 (`/play/classic`)

```text
+--------------------------------------------------------------------------------------------------+
|  Classic Mode  •  Simplified Chinese  •  Time: 60s  •  Correct Before Continue     [Esc: Pause]  |
+--------------------------------------------------------------------------------------------------+
|       136 CPM                  98.4%                     00:42                   38x             |
|      LIVE SPEED               ACCURACY                 REMAINING                COMBO            |
+--------------------------------------------------------------------------------------------------+
|                                                                                                  |
|   在浩瀚的宇宙中，每一颗行星都沿着属于自己的轨道平稳运行。打字也是如此，                         |
|   当你不再急于求成，而是找到手指敲击键盘的自然[节]奏时，速度与准确率便会                         |
|   水到渠成地同步提升。真正的熟练源于日复一日的专注练习，而非一时的冲刺。                         |
|                                                                                                  |
+--------------------------------------------------------------------------------------------------+
|  [===================================>                          ] 58%  (Passage 1 - Auto-next)   |
|  Shortcuts:  [Tab] Restart Session    [Esc] Pause / Resume                                       |
+--------------------------------------------------------------------------------------------------+
```

- **实时指标栏（Live Metrics Bar）**：大号等宽数字展示 `LIVE SPEED (WPM/CPM)`、`ACCURACY`、`TIME (Elapsed or Remaining)` 与 `COMBO`。
- **底部快捷键提示栏**：清晰标注 `[Tab] Restart Session` 与 `[Esc] Pause / Resume`。

---

### 6.3 Race Mode 界面 (`/play/race`)

在打字视口正上方增加高度 `110px` 的 **Dual-Lane Telemetry Track（双车道竞速轨道）**：

```text
+--------------------------------------------------------------------------------------------------+
|  YOU (Player 1)   [====================(Car:Cyan)>                           ]  76 WPM  (+1.8s)  |
|  GHOST (Best)     [=================(Car:Ghost)>                             ]  71 WPM           |
+--------------------------------------------------------------------------------------------------+
```

- **车道 1（玩家赛车）**：青色高亮赛车图标，随玩家实际正确输入进度百分比平滑右移。
- **车道 2（对手 Ghost 赛车）**：半透明紫/银色幽灵赛车，根据历史 `GhostReplay` 时间序列插值平滑移动（若无历史 Ghost，则显示 `TARGET (50 WPM)` 匀速领航车）。
- **右侧实时遥测差值**：实时显示领先或落后秒数/字数（领先为绿色 `+1.8s Ahead`，落后为琥珀色 `-0.9s Behind`）。

---

### 6.4 Challenge Mode 界面 (`/play/challenge`)

根据所选挑战子模式，在打字视口上方展示对应的专属挑战 HUD：
1. **Perfect Run HUD**：
   - 显示金色护盾徽章 `PERFECT SHIELD ACTIVE (0 Mistakes)`；一旦出现首次错误，护盾平滑碎裂并切换为银色 `EXCELLENT TIER (1/2 Mistakes Allowed)`，鼓励用户继续完成文章。
2. **Survival HUD**：
   - 醒目的动态生命倒计时能量条（`00:18.4 / 00:45.0 Max`）。每次正确输入一词/汉字，能量条右侧弹出绿色微光 `+0.5s`；当剩余时间 `< 5 秒` 时，能量条边框呈柔和琥珀色呼吸闪烁。
3. **Combo Rush HUD**：
   - 展示连击进度环与当前倍率档位（`x1.0` -> `x1.5` -> `x2.0` -> `x3.0` -> `x4.0 MAX`）以及实时跳动的 `CHALLENGE SCORE`。

---

### 6.5 Chase Mode 警察追逐界面 (`/play/chase`)

在打字视口上方展示高度 `130px` 的 **2D 横向追逐视口（2D Side-Scrolling Pursuit Banner）**：

```text
+--------------------------------------------------------------------------------------------------+
|  [TIME LEFT: 00:54]          <<< GAP: 24.5 m (Closing In!) >>>            [SUPER BOOST x1.15!]   |
|  ------- [Police Car (Red/Blue Lights)] --------------------> [Thief Car ( Amber )] ------------ |
|  =============================================================================================== |
+--------------------------------------------------------------------------------------------------+
```

- **视觉表达**：
  - 道路分隔线随当前速度向后平滑滚动（支持 `Reduce Motion` 下静态展示进度条）。
  - 警车（左侧）与小偷车（右侧）之间的水平间距根据 `Remaining Gap(t) / Initial Gap` 动态缩放。
  - 当 `Remaining Gap` 缩小时，顶部浮现非干扰式激励微提示（`You're closing in!` / `Almost caught!`）；当连击达到 `Speed Boost` 或 `Super Boost` 时，警车尾部出现柔和的蓝色气流光效。
  - 追上瞬间（`Gap == 0m`），警车并排截停小偷车，展示 `Thief Caught!` 胜利横幅并进入结算页。

---

### 6.6 Results 成绩结算页面 (`/results/:sessionId`)

练习或游戏结束时，平滑过渡至结构化的结算仪表盘：

1. **顶部英雄指标区（Hero Banner）**：
   - 若打破同条件历史纪录，顶部展示金色徽章 **`New Personal Best! (+8 WPM faster than your previous best)`**。
   - 游戏模式额外展示胜负结果（如 **`Thief Caught in 42.3s!`** 或 **`You beat your Ghost by 2.4s!`**）。
   - 核心大字号指标卡：**`78 WPM`（或 `145 CPM`）**、**`98.6% Accuracy`**、**`94% Consistency`**、**`Game Score: 2,450`**。
   - 次级统计网格：`Raw Speed`、`Duration`、`Errors (First-attempt)`、`Corrections (Backspaces)`、`Best Peak Speed`。
2. **当前归属玩家与快速改名栏（Auto-Saved Leaderboard Banner）**：
   - 显示：`Saved to Local Leaderboard as [ Player 1 ]` + **`[ Switch Player / Edit Name ]`** 按钮（点击可立即将本局成绩改归到其他家庭成员名下）。
3. **中部双轴折线图（Speed & Error Timeline Chart）**：
   - X 轴为练习时间（秒），左 Y 轴为每个时间窗口的 `Net Speed`（实线）与 `Raw Speed`（虚线），并在发生错误的时刻以红色圆点标注在时间轴上（鼠标悬停显示当时打错的字符如 `Expected: 佳 / Typed: 家`）。
4. **底部行动栏（Action Bar）**：
   - **`[ Try Again (Tab / Enter) ]`**（默认主焦点按钮）
   - `[ Next Passage ]` / `[ Next Challenge ]`
   - `[ Choose Another Opponent ]`（Race 模式专属）
   - `[ Back to Play ]`

---

### 6.7 Library 内容库与纯文本导入界面 (`/library`)

采用二级标签页导航：`Explore Library (200-300 Passages)` | `My Library` | `Favourites` | `Continue Reading` | `+ Import Text`。

1. **Explore Library 筛选与卡片网格**：
   - 顶部工具栏：搜索框（Search title, content, author, source）+ 语言切换（`All` / `English` / `Chinese`）+ 8 大分类下拉框 + 难度筛选（`Easy` - `Expert`）+ 时长筛选（`Quick 15-30s` / `Short 1-2m` / `Medium 3-5m` / `Long 5-10m`）。
   - 文章卡片清楚展示：`Title`、`Language Badge`、`Category`、`Difficulty`、`Character Count`、`Est. Duration`、`Author & Authoritative Source`（如 *Project Gutenberg / Arthur Conan Doyle* 或 *MDN Web Docs*）、前两行正文预览、收藏星标按钮、`[ Preview ]` 与 **`[ Start Typing ]`**（点击可选择进入 Classic / Race / Challenge / Chase 任一模式）。
2. **Import Text 纯文本导入与双栏对照清理向导**：
   - **Step 1 (Input)**：提供拖拽上传区（明确标注：`Supported formats: .txt, .md, .markdown (Max 2MB)`）与大尺寸剪贴板粘贴文本框。若拖入 `.pdf` 或 `.docx`，显示醒目的琥珀色横幅：**`This file format is not supported. Please upload a .txt or .md file, or copy and paste the text directly.`**
   - **Step 2 (Clean & Preview)**：左侧为清洗选项复选框（`Remove Extra Spaces`, `Fix Line Breaks`, `Strip Markdown Formatting`, `Normalise Punctuation`, `Trim Empty Lines`）及长文自动分段开关（`Split into ~2-minute Practice Sessions`）；右侧实时展示清洗并分段后的正文预览（用户可直接手动编辑微调）。
   - **Step 3 (Metadata & Save)**：确认 `Language`（若检测到选了中文却粘贴纯英文，弹出温和提示建议切换为 English）、填写 `Title` 与 `Category`，点击 `[ Save to My Library & Start Typing ]`。
3. **Continue Reading 长文分段卡片**：
   - 展示长文章总体进度条（如 **`Part 3 of 8 • 37% Completed`**）、上次练习时间，点击 **`[ Continue Typing Part 4 ]`** 直接进入下一未完成分段。

---

### 6.8 Leaderboard 本地排行榜 (`/leaderboard`) & Progress 个人进步页 (`/progress`)

1. **Leaderboard 页面**：
   - 顶部四大榜单切换：`Best Speed` | `Highest Accuracy` | `Best Game Score` | `Personal Records`。
   - 多维筛选栏：`Language (EN / ZH)`（严格隔离，绝不混排 WPM 与 CPM）、`Game Mode`、`Duration`、`Difficulty`、`Error Policy`、`Player Filter`。
   - 表格列：`Rank (#1, #2, #3 带奖牌图标)`、`Player Name`、`Speed (WPM/CPM) / Game Score`、`Accuracy`、`Consistency`、`Passage Title`、`Date`、操作列（`View Result` / `Edit Player Name` / `Delete`）。
2. **Progress 页面**：
   - **Overview 摘要卡**：`Total Practice Time`、`Completed Sessions`、`EN Avg / Best WPM`、`ZH Avg / Best CPM`、`Current Streak`。
   - **Calendar Heatmap**：仿 GitHub 贡献图的年度/月度打字热力图，颜色深浅映射当日有效练习分钟数。
   - **Trend Charts**：支持分别查看 English 与 Chinese 的 `Speed Trend`、`Accuracy Trend`、`Consistency Trend` 折线图。
   - **Achievements 勋章墙**：按 6 大类别（`Speed`, `Accuracy`, `Consistency`, `Practice`, `Games`, `Library`）展示已解锁（高亮彩色 + 解锁日期）与未解锁（灰阶 + 进度条如 `3 / 7 Days`）成就卡片。

---

## 7. 响应式适配与无障碍设计规范 (Responsiveness & Accessibility)

### 7.1 跨设备视口断点策略 (Viewport Breakpoints)

| 设备形态 | 视口宽度范围 | 布局与交互行为 |
|---|---|---|
| **Desktop / Laptop** | `>= 1024px` | 完整水平顶部导航、双列/四列卡片网格、支持全部快捷键与完整打字视口 |
| **Tablet (Physical Keyboard)** | `768px - 1023px` | 紧凑顶部导航、双列模式卡片、完整支持外接物理键盘打字与中文输入法跟随 |
| **Mobile Phone** | `< 768px` | 顶部展示高辨识度的友好引导卡片：**`Type Orbit works best with a physical keyboard. Please use a desktop, laptop or tablet with a keyboard.`** 同时下方仍允许用户只读浏览内置文章库（Library）、查看历史统计与导出备份数据，并提供 `[ I have a physical keyboard connected - Enter Practice ]` 旁路按钮（不武断封锁连了蓝牙键盘的小屏设备） |

### 7.2 无障碍与动效降级 (A11y & Reduced Motion)
- **全键盘导航**：所有交互控件具备高对比度的 `:focus-visible` 焦点环（`2px solid var(--accent-primary)`，`offset 2px`）。
- **屏幕阅读器友好**：实时速度与倒计时区域设置 `aria-live="off"`（避免读屏软件在打字期间每秒朗读数字打断用户），仅在练习开始、暂停、完成结算或遇到关键错误提示时通过专用 `aria-live="polite"` 节点播报摘要。
- **动效降级（`prefers-reduced-motion: reduce` 或设置开启 `Reduce Motion`）**：
  - 光标平滑位移改为瞬时定位；
  - 赛车与警匪追逐场景停止道路背景高速滚动，仅保留车辆位置进度指示器的平稳更新；
  - 关闭结算页庆祝彩带/脉冲动画。
