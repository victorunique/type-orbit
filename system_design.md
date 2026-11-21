# Type Orbit - System Architecture Design Document (`system_design.md`)

**Version:** 1.0  
**Status:** Approved Engineering Specification  
**Target Product:** Type Orbit (PRD v1.0)  
**Architecture Style:** Modular Client-Side Clean Architecture (Pure Core + Imperative Shell)  
**Deployment Target:** Cloudflare Pages (Static SPA / PWA)

---

## 1. 架构设计目标与工程铁律 (Architectural Goals & Engineering Mandates)

Type Orbit 采用**纯前端、零后端、本地优先（Local-First）**的架构。为了保证长期可维护性、极致的输入响应性能以及可验证的代码质量，系统架构严格遵循以下工程准则：

1. **Pure Core, Imperative Shell（纯函数核心与副作用外壳分离）**：
   - 核心打字引擎（`TypingEngine`）、文本匹配器（`TextMatcher`）、计分器（`ScoringEngine`）、游戏规则计算器（`GameRules`）、文本清洗与分段器（`PassageSegmentation`）必须编写为**无副作用的纯 TypeScript 函数或纯状态机**，完全不依赖 React、DOM 或 IndexedDB。
   - 所有浏览器副作用（DOM 焦点、IME 事件监听、`requestAnimationFrame`、IndexedDB 读写、`localStorage`、Web Audio 音效）全部隔离在适配器层（Adapters & Persistence Layer）。
2. **严格的模块化契约（Modular Input/Output Contracts）**：
   - 每个核心模块必须拥有显式的 TypeScript 输入类型（Input DTO）、输出类型（Output DTO）与错误类型（Result / Explicit Error Union），杜绝使用 `any`、类型断言逃逸或静默捕获异常（No Silent Catch）。
   - 每个独立模块必须支持**独立手动调用与验证**：纯逻辑模块提供 CLI 验证入口（通过 `npx tsx` 独立执行并输出完整参数说明），前端核心交互组件提供独立的沙盒测试路由（`/__dev__/sandbox/:module`）。
3. **代码简洁度与静态质量门禁（Simplicity & Static Quality Gates）**：
   - 单函数代码行数严格控制在 **30 行以内**，单函数圈复杂度（Cyclomatic Complexity）严格控制在 **10 以内**。
   - 静态检查（ESLint + TypeScript `strict: true` + `noUncheckedIndexedAccess: true`）执行**零警告（Zero-Warning）**策略，禁止 `eslint-disable` 或 `@ts-ignore`。
4. **测试驱动开发（TDD）与变异测试（Mutation Testing）**：
   - 遵循 Red-Green-Refactor 循环，先写失败测试再写实现。
   - 核心与业务代码单元测试覆盖率 **>= 90%**（Vitest），变异测试得分 **>= 85%**（StrykerJS），端到端测试（Playwright）覆盖全部核心用户旅程与跨视口（Desktop / Tablet / Mobile）验证。

---

## 2. 技术栈选型与构建工具链 (Technology Stack & Toolchain)

| 层级 (Layer) | 技术选型 (Technology) | 选型理由与工程约束 |
|---|---|---|
| **编程语言** | TypeScript 5.x (`strict: true`) | 强制显式函数返回类型、开启 `noUncheckedIndexedAccess` 与 `exactOptionalPropertyTypes` |
| **UI 框架** | React 19 + React Router v7 | 仅负责视图渲染与路由切换，不包含核心计分或输入比对状态机 |
| **构建工具** | Vite 6 + `vite-plugin-pwa` | 极速构建、按语言/分类代码分片（Code Splitting）、Service Worker 离线缓存 |
| **样式与组件** | Tailwind CSS v4 + shadcn/ui (Radix Primitives) | 基于语义化 CSS 变量实现 Dark / Light / System 主题与高无障碍可访问性（A11y） |
| **状态管理** | Zustand (全局轻量状态) + 纯状态机 Reducer | UI 偏好与导航状态使用 Zustand；高频打字帧状态使用无锁纯 Reducer + 订阅通知 |
| **动画与图表** | CSS Transitions + `requestAnimationFrame` + 轻量 SVG 折线图 | 赛车与追逐画布使用独立 `rAF` 渲染层，绝不触发正文 DOM 树重排或整段重渲染 |
| **本地存储** | IndexedDB (`idb` 轻量封装) + `localStorage` | `localStorage` 存轻量偏好；`IndexedDB` 存文章库、历史记录、排行榜、成就与 Ghost 轨迹 |
| **音效引擎** | Web Audio API (合成/预加载轻量音效缓冲) | 零延迟音频反馈，默认关闭逐键音，仅在里程碑/破纪录/追逐结果触发轻量音效 |
| **质量门禁** | ESLint 9 + Prettier + Vitest + StrykerJS + Playwright | 自动化校验圈复杂度、函数长度、覆盖率 (>=90%)、变异得分 (>=85%) 与真实浏览器 E2E |

---

## 3. 系统分层架构 (Layered Architecture)

```mermaid
flowchart TD
    subgraph Presentation["1. Presentation Layer (React UI & A11y)"]
        Nav["AppShell & TopBar"]
        Pages["Pages: Play / Library / Leaderboard / Progress / Settings"]
        TypingView["In-place Typing Viewport & Caret Follower"]
        GameCanvas["2D Track & Chase Canvas (rAF isolated)"]
        DevSandbox["Isolated Module Test Sandbox (/__dev__/sandbox)"]
    end

    subgraph Application["2. Application Layer (Controllers & Use Cases)"]
        SessionCtrl["PracticeSessionController"]
        GameCtrl["GameModeController (Classic / Race / Challenge / Chase)"]
        LibMgr["LibraryManager & ContentLoader"]
        RankMgr["Leaderboard & PersonalRecordManager"]
        ProgMgr["Progress, DailyQuest & AchievementManager"]
    end

    subgraph Core["3. Core Engine Layer (100% Pure TypeScript, Zero DOM/React)"]
        StateMachine["TypingStateMachine (Idle/Ready/Typing/Composing/Paused/Completed)"]
        Matcher["TextMatcher & IME Prefix Truncation Engine"]
        Scorer["ScoringEngine (WPM / Mixed CPM / Accuracy / Consistency)"]
        Timer["MonotonicTimerCalc"]
        Rules["GameRulesEngine (Ghost / Perfect / Survival / Combo / Chase)"]
        TextProc["TextCleaner, MarkdownStripper & PassageSegmenter"]
    end

    subgraph Persistence["4. Persistence & Content Layer (Side-Effect Adapters)"]
        IMEAdapter["DOM Input & IME Coordinate Adapter"]
        IDB["IndexedDB Repository (type-orbit-db v1)"]
        LocalPrefs["localStorage Settings Adapter"]
        StaticContent["Versioned Static Content Chunks (200-300 Passages)"]
        Backup["JSON Schema Validator & Import/Export Service"]
    end

    Presentation --> Application
    Application --> Core
    Application --> Persistence
    IMEAdapter --> SessionCtrl
```

---

## 4. 核心模块详细设计与输入/输出契约 (Core Module Specifications & Contracts)

为满足模块化与独立可测试要求，所有核心模块均定义严格的输入/输出接口，并支持通过 CLI（`npx tsx src/engine/<module>/cli.ts --help`）或前端沙盒路由独立调用验证。

### 4.1 文本匹配与标准化模块 (`src/engine/matcher/`)

负责根据练习开始前锁定的规则对目标文本进行预处理，并对每次提交的字符（单字符或中文输入法多字词）进行逐字符比对。

#### 核心规则实现：
1. **Unicode 安全切分**：使用 `Intl.Segmenter`（粒度 `grapheme`）将目标文本切分为可见字符数组 `TargetToken[]`，确保任何包含组合符号的字符不会被拆碎。
2. **中英标点兼容映射（Chinese Punctuation Mode）**：
   - 当开启兼容匹配时，建立双向等价映射表：`{ "，": ",", "。": ".", "！": "!", "？": "?", "；": ";", "：": ":", "（": "(", "）": ")", "“": "\"", "”": "\"", "‘": "'", "’": "'", "、": "," }`。
3. **中文多字词部分错误的「严格前缀截断 + 整块回退」（PRD 5.3 / 5.5）**：
   - 在 `errorPolicy === 'correct-before-continue'` 下，若当前错误缓冲区 `errorBuffer` 非空，任何新增字符提交均直接追加进 `errorBuffer`（或提示需先退格），不推进正确游标 `cursorIndex`。
   - 若当前 `errorBuffer` 为空，且单次提交字符串 $S = c_1 c_2 \dots c_k$（$k \ge 1$）：
     - 从 $i = 1 \dots k$ 依次与目标字符 `tokens[cursorIndex]` 比对：
     - 若匹配成功且此前未遇到错字，则 `cursorIndex` 前进 1，记录该槽位为 `Correct`（若该槽位曾有历史错误记录，则标记视觉状态为 `Corrected`，但保留 `firstAttemptCorrect = false`）。
     - 一旦在位置 $j$ 发生不匹配，则子串 $c_j c_{j+1} \dots c_k$ 全部推入 `errorBuffer`，当前槽位 `tokens[cursorIndex]` 视觉状态设为 `Incorrect`，并记录该槽位首次尝试失败。
     - 用户每按一次 `Backspace`，从 `errorBuffer` 尾部弹出一个字符；当 `errorBuffer` 清空时，`tokens[cursorIndex]` 恢复为 `Current` 等待重新输入。

#### 显式接口契约：

```typescript
export type LanguageCode = 'en' | 'zh';
export type ErrorPolicy = 'correct-before-continue' | 'allow-mistakes';
export type TokenState = 'untyped' | 'current' | 'correct' | 'incorrect' | 'corrected';

export interface MatchConfig {
  readonly language: LanguageCode;
  readonly errorPolicy: ErrorPolicy;
  readonly caseSensitive: boolean;
  readonly includePunctuation: boolean;
  readonly normaliseSpaces: boolean;
  readonly chinesePunctuationCompatible: boolean;
}

export interface TargetToken {
  readonly index: number;
  readonly char: string;
  readonly isCjk: boolean;
  readonly isAlphanumeric: boolean;
  readonly isWhitespace: boolean;
  readonly isPunctuation: boolean;
  readonly state: TokenState;
  readonly hadError: boolean;
  readonly typedWrongChar?: string;
}

export interfaceCommitInput {
  readonly committedText: string;
  readonly timestampMs: number;
}

export interface MatchStepResult {
  readonly tokens: readonly TargetToken[];
  readonly cursorIndex: number;
  readonly errorBuffer: readonly string[];
  readonly newlyCorrectCount: number;
  readonly newlyEvaluatedAttempts: number;
  readonly newlyErrorsCount: number;
  readonly isCompleted: boolean;
}
```

---

### 4.2 输入法适配器与状态机模块 (`src/engine/input/` & `src/engine/typing/`)

负责隔离浏览器 DOM 输入事件、维护打字状态机，并驱动隐藏 `textarea` 的动态坐标跟随。

#### 状态机定义 (`TypingSessionStatus`)：

```mermaid
stateDiagram-v2
    [*] --> Idle
    Idle --> Ready : loadPassage()
    Ready --> Typing : first printable beforeinput
    Ready --> Composing : first compositionstart
    Typing --> Composing : compositionstart
    Composing --> Typing : compositionend (commit text)
    Composing --> Typing : composition cancel (Esc / empty)
    Typing --> Paused : Esc key / window blur
    Paused --> Typing : resume()
    Typing --> Completed : all tokens completed / timer expired
    Ready --> Abandoned : leave / restart
    Typing --> Abandoned : leave / restart
    Paused --> Abandoned : leave / restart
```

#### 关键技术规范：
1. **有效计时启动判定（PRD 6.1）**：
   - 在 `Ready` 状态下，监听 `keydown`、`compositionstart` 与 `beforeinput`。
   - 忽略所有修饰键与导航功能键（`Shift`, `Control`, `Alt`, `Meta`, `CapsLock`, `Tab`, `Escape`, `Arrow*`, `Page*`, `Home`, `End`, `F1-F12`）。
   - 仅当触发首个 `compositionstart` 或首个 `beforeinput`（`inputType === 'insertText' || inputType === 'insertCompositionText'` 且含有效字符）时，记录 `startedAtMonotonicMs = performance.now()` 并进入 `Typing` / `Composing` 状态。
2. **IME 候选框坐标动态跟随（PRD 5.2）**：
   - 隐藏 `textarea` 样式为 `position: absolute; width: 1px; height: 1.2em; opacity: 0; pointer-events: none; z-index: -1; padding: 0; border: 0;`。
   - 每次 `cursorIndex` 改变、窗口 `resize` 或文本区滚动时，读取当前 `Current` 字符 DOM 节点的 `offsetLeft` 与 `offsetTop`，将 `textarea` 的 `transform: translate3d(x, y, 0)` 更新至该字符左下角基准线，确保 macOS / Windows 系统输入法候选框始终紧贴当前字正下方弹出。
3. **全局快捷键防冲突拦截（PRD 2.7 / 17.2）**：
   - 当 `status === 'Composing'`（即 `isComposing === true`）时，键盘监听器放行 `Enter`、`Space`、`0-9`、`Escape`、`Backspace`，**严禁**触发重开或暂停。
   - 仅当 `status !== 'Composing'` 时：
     - `Escape` 切换 `Typing <-> Paused`。
     - `Tab`（或根据用户设置的 `Tab + Enter`）触发 `restartSession()`。

---

### 4.3 统一计时与计分引擎 (`src/engine/scoring/`)

完全纯函数实现，所有除法与时间边界均做防零除保护。

#### 核心数学公式：

1. **实际有效时长 (`elapsedMinutes`)**：
   $$\text{ElapsedSeconds} = \frac{\text{ ActiveDurationMs }}{1000}, \quad \text{ElapsedMinutes} = \frac{\text{ActiveDurationMs}}{60000}$$
   （注：扣除所有处于 `Paused` 状态的时间段；当 `ActiveDurationMs < 500` 时，实时瞬时速度平滑显示为 `0` 以防首帧脉冲无穷大）。

2. **英文速度 (`WPM`)**：
   $$\text{WPM} = \text{round}\left(\frac{\text{CorrectCharacters} / 5}{\text{ElapsedMinutes}}\right)$$
   - `CorrectCharacters` 包含所有已正确推进的字母、数字、必打标点与空格。
   - `Raw WPM` = $\text{round}\left(\frac{\text{TotalEvaluatedCharacterAttempts} / 5}{\text{ElapsedMinutes}}\right)$。

3. **中文及中英混排速度 (`CPM`)（PRD 6.3）**：
   定义**有效汉字当量（Chinese Character Equivalents, `CCE`）**：
   $$\text{CCE} = \text{CorrectCjkCount} + \frac{\text{CorrectAsciiAlphanumericCount}}{5}$$
   $$\text{CPM} = \text{round}\left(\frac{\text{CCE}}{\text{ElapsedMinutes}}\right)$$
   - 空格与标点不计入 `CCE` 分子，但必打标点计入准确率的分母与分子。

4. **双语统一标准进度单位 (`Standard Progress Unit, U`)（PRD 10.1）**：
   - 英文：$U = \frac{\text{CorrectCharacters}}{5}$
   - 中文：$U = \frac{\text{CCE}}{2.5}$

5. **首次尝试准确率 (`Accuracy`)（PRD 6.4）**：
   $$\text{Accuracy} = \text{roundTo1Decimal}\left(\frac{\text{FirstAttemptCorrectCharacters}}{\text{TotalEvaluatedCharacterAttempts}} \times 100\right)$$
   - `Backspace` 删除操作本身不增加 `TotalEvaluatedCharacterAttempts`，仅记录在 `correctionCount` 中；删除后重新输入的字符作为一次新的 `EvaluatedCharacterAttempt` 计入分母。

6. **速度稳定性 (`Consistency`)（PRD 6.5）**：
   - 每隔 `1000ms` 采样一次当前窗口的瞬时有效速度 $v_1, v_2, \dots, v_n$。
   - 若有效样本数 $n < 3$ 或平均速度 $\mu \le 0$，返回 `100%`。
   - 计算样本标准差 $\sigma = \sqrt{\frac{1}{n}\sum_{i=1}^n (v_i - \mu)^2}$ 与变异系数 $CV = \frac{\sigma}{\mu}$：
   $$\text{Consistency} = \text{clamp}\left(\text{round}\left((1 - CV) \times 100\right), 0, 100\right)$$

---

### 4.4 游戏模式规则引擎 (`src/engine/games/`)

四个游戏模式共享 `TypingEngine` 输出的 `MatchStepResult` 和 `ScoringSnapshot`，各自通过纯函数计算游戏状态快照：

#### 1. Classic Mode (`src/engine/games/classic.ts`)
- **Time 子模式（15s / 30s / 60s / 120s）**：支持跨文章自动接续（Auto-continue）。当用户在剩余时间 $> 0$ 时打完当前文章最后一个字符，控制器立即从同一 `Language + Category + Difficulty` 池中预取下一篇未读文章追加至文本流，并将完成的文章 ID 追加到 `completedPassageIds` 数组。
- **Passage / Custom / Focus 子模式**：打完当前文章（或分段）即完成会话。

#### 2. Race Mode (`src/engine/games/race.ts`)
- **Ghost 轨迹采样与插值**：
  - 每次有效练习每秒（及完成瞬间）采样 `{ elapsedMs: number, progressRatio: number, correctUnits: number }` 存入 `GhostReplay.progressSamples`。
  - 比赛进行到时刻 $t$ 时，对 `progressSamples` 进行线性插值（Linear Interpolation），得出 Ghost 当前精确位置比例 `ghostProgressRatio(t)`，保证 Ghost 赛车平滑还原历史真实变速过程。
  - 若当前文章无匹配的 `GhostReplay`（校验 `passageId` + `passageHash` + `errorPolicy`），自动降级为 `Target Speed` 对手（默认英文 `50 WPM` / 中文 `125 CPM`，用户可调）。

#### 3. Challenge Mode (`src/engine/games/challenge.ts`)
- **Perfect Run**：实时追踪 `errorCount` 与 `accuracy`。完成时判定：`errorCount === 0` 为 `Perfect`（奖励 1000 分）；`accuracy >= 98 && errorCount <= 2` 为 `Excellent`（奖励 600 分）；其余完成为 `Completed`（奖励 300 分）。
- **Survival**：初始 `remainingMs = 20000`，上限 `45000`，总局时长上限 `300000`。每新增 $\Delta U$ 正确进度，增加时间：
  $$\Delta T_{\text{ms}} = \Delta U \times 1200 \times 0.90^{\lfloor \text{elapsedSeconds} / 30 \rfloor}$$
- **Combo Rush**：维护 `currentCombo` 与 `bestCombo`。连击档位：`0-9 -> 1.0x`, `10-24 -> 1.5x`, `25-49 -> 2.0x`, `50-99 -> 3.0x`, `>=100 -> 4.0x`。
- **Daily Quest**：使用确定性哈希函数 ` generateDailyQuests(localDateString: string)` 生成当日 3 项固定任务（1 项英文/通用时长任务、1 项中文/高准确率任务、1 项零失误/游戏模式任务）。
- **Challenge Score 公式**：
  $$\text{ChallengeScore} = \text{round}\left((U \times 100 + \text{ComboBonus}) \times \left(\frac{\text{Accuracy}}{100}\right)^2 + \text{CompletionBonus} + \text{RemainingSeconds} \times 15\right)$$

#### 4. Chase Mode (`src/engine/games/chase.ts`)
- **虚拟距离单位（Virtual Meters, `m`）**：
  - 基础推进：$\Delta D_{\text{base}} = \Delta U \times 5.0\text{ m}$（即英文每正确字符 `1.0 m`，中文每有效汉字当量 `2.0 m`）。
  - 实际推进：$\Delta D_{\text{police}} = \Delta D_{\text{base}} \times \text{BoostFactor}$。
- **定量难度参数表**：
  - `Easy`: $V_{\text{thief}} = 2.5\text{ m/s}$ (`150 m/min`), $D_{\text{gap},0} = 40\text{ m}$, $T_{\text{max}} = 90\text{ s}$, `MaxBoost = 1.20`, `DiffMult = 1.0`
  - `Normal`: $V_{\text{thief}} = 4.167\text{ m/s}$ (`250 m/min`), $D_{\text{gap},0} = 60\text{ m}$, $T_{\text{max}} = 90\text{ s}$, `MaxBoost = 1.15`, `DiffMult = 1.25`
  - `Hard`: $V_{\text{thief}} = 5.833\text{ m/s}$ (`350 m/min`), $D_{\text{gap},0} = 75\text{ m}$, $T_{\text{max}} = 75\text{ s}$, `MaxBoost = 1.12`, `DiffMult = 1.5`
  - `Expert`: $V_{\text{thief}} = 7.5\text{ m/s}$ (`450 m/min`), $D_{\text{gap},0} = 90\text{ m}$, $T_{\text{max}} = 60\text{ s}$, `MaxBoost = 1.10`, `DiffMult = 2.0`
- **Chase Game Score 公式**：
  $$\text{ChaseScore} = \text{round}\left(\left(D_{\text{police}} \times 5 + (\text{isCaught} ? 1000 + T_{\text{rem}} \times 20 : 0) + \text{BestCombo} \times 5\right) \times \text{DiffMult}\right)$$

---

### 4.5 内容库、纯文本导入与长文分段模块 (`src/content/` & `src/features/library/`)

1. **内置 200-300 篇权威语料库分片架构（PRD 12.3 / 21.3）**：
   - 构建时位于 `src/content/catalog/`：
     - `manifest.json`：包含全部 200-300 篇文章的轻量元数据（`id`, `title`, `language`, `category`, `difficulty`, `characterCount`, `estimatedDurationSeconds`, `source`, `author`, `tags`, `contentVersion`, `contentHash`, `previewSnippet`），大小约 `60-80 KB`，供 Library 页面秒级全文检索与多维筛选。
     - 正文按 `language` + `category` 拆分为 16 个静态 JSON 分片（例如 `public/content/en-technology.v1.json`, `public/content/zh-literature.v1.json`），练习或预览时按需异步加载并由 Service Worker 缓存。
   - 提供构建期校验脚本 `scripts/validate-corpus.ts`：强制检查文章总数在 `200 - 300` 篇之间、中英文比例均衡、每篇文章均包含非空的权威 `source` 与 `author`、无非法控制字符，并自动计算 SHA-256 `contentHash`。
2. **自定义内容导入与清理引擎（PRD 12.8 / 12.9）**：
   - 仅接受 `.txt`、`.md` / `.markdown` 文件或剪贴板粘贴文本。
   - 若用户上传非 `.txt/.md` 文件，立即返回类型安全的 `ImportError('UNSUPPORTED_FORMAT')` 并展示：**`This file format is not supported.`**
   - 单文件大小上限设为 `2 MB`（纯文本约 100 万字），超出返回 `ImportError('FILE_TOO_LARGE')`。
   - 提供纯函数清理管道（用户可勾选预览）：
     - `stripMarkdownFormatting(text)`：移除标题 `#`、粗体/斜体 `*`、链接 URL `[text](url) -> text`、代码块围栏，保留纯净可读正文。
     - `fixLineBreaks(text)`、 `removeExtraSpaces(text)`、`normalisePunctuation(text, lang)`、`trimEmptyLines(text)`。
3. **长文章智能分段器（`PassageSegmenter`，PRD 12.10 / 12.11）**：
   - 当文章预计练习时长超过 `3 分钟`（英文 `> 750 字符`，中文 `> 350 字`）时，提供 `Split into Practice Sessions`。
   - 分段算法优先在**自然段落边界（`\n\n`）**切分；若单段过长，则在**句末标点边界（`。！？.!?` 及紧随的后引号）**切分，**严禁**将英文单词或中文词组从中间切断。

---

## 5. 本地数据持久化架构 (Persistence Layer & IndexedDB Schema)

### 5.1 存储职责划分
- **`localStorage` (`type_orbit_user_settings_v1`)**：存储 `UserSettings`，确保首屏同步读取主题（`dark` / `light` / `system`）、字号、当前活跃玩家昵称（`activePlayerName`，默认 `"Player 1"`）而无闪烁（Zero FOUC）。
- **`IndexedDB` (`type-orbit-db`, Schema Version `1`)**：存储所有结构化业务实体，使用事务（Transactions）保证 `PracticeSession`、`GameResult`、`LeaderboardEntry`、`DailyProgress` 与 `Achievement` 的原子写入。

### 5.2 IndexedDB Object Stores 与索引设计

| Object Store | Primary Key (`keyPath`) | Indexes | 说明 |
|---|---|---|---|
| `custom_passages` | `id` | `by_language` (`language`), `by_category` (`category`), `by_updated` (`updatedAt`) | 用户导入保存的自定义文章 (`Passage`) |
| `passage_user_states` | `passageId` | `by_favourite` (`isFavourite`), `by_last_practised` (`lastPractisedAt`) | 内置与自定义文章的收藏状态与最近练习时间 (`PassageUserState`) |
| `reading_progress` | `passageId` | `by_last_practised` (`lastPractisedAt`) | 长文章分段阅读进度 (`ReadingProgress`) |
| `practice_sessions` | `id` | `by_started_at` (`startedAt`), `by_language_mode` (`[language, gameMode]`), `by_passage` (`passageId`), `by_player` (`playerName`) | 每次练习的完整记录，含速度与错误时间序列 (`PracticeSession`) |
| `game_results` | `id` | `by_session` (`sessionId`), `by_mode_score` (`[gameMode, gameScore]`) | 游戏模式专属结算数据 (`GameResult`) |
| `leaderboard_entries` | `id` | `by_session` (`sessionId`, unique), `by_filter` (`[language, gameMode, rankingCategory]`), `by_player` (`playerName`) | 自动上榜与多人昵称关联的本地排行榜条目 (`LeaderboardEntry`) |
| `ghost_replays` | `id` | `by_passage_hash` (`[passageId, passageHash, errorPolicy]`), `by_session` (`sessionId`) | 用于 Race 模式的最佳与最近一次 Ghost 采样轨迹 (`GhostReplay`) |
| `daily_progress` | `date` (`YYYY-MM-DD`) | - | 每日有效练习时长、Streak 计数及 3 项 Daily Quests 状态 (`DailyProgress`) |
| `achievements` | `achievementId` | `by_unlocked_at` (`unlockedAt`) | 成就解锁记录与当前进度 (`Achievement`) |

### 5.3 核心 TypeScript 数据实体定义 (`src/types/schema.ts`)

```typescript
export interface SpeedSample {
  readonly elapsedSeconds: number;
  readonly netSpeed: number;
  readonly rawSpeed: number;
  readonly accuracy: number;
}

export interface ErrorEventRecord {
  readonly elapsedMs: number;
  readonly tokenIndex: number;
  readonly expectedChar: string;
  readonly actualChar: string;
}

export interface PracticeSession {
  readonly id: string;
  readonly playerName: string;
  readonly passageId: string;
  readonly completedPassageIds: readonly string[];
  readonly passageVersion: number;
  readonly language: LanguageCode;
  readonly gameMode: 'classic' | 'race' | 'challenge' | 'chase';
  readonly practiceType: string;
  readonly difficulty: 'easy' | 'normal' | 'hard' | 'expert';
  readonly errorPolicy: ErrorPolicy;
  readonly duration: number; // 实际有效练习秒数 (float)
  readonly targetDurationSeconds?: number; // 定时模式的目标秒数 (15/30/60/120)
  readonly correctCharacters: number;
  readonly evaluatedAttempts: number;
  readonly errorCount: number;
  readonly correctionCount: number;
  readonly accuracy: number;
  readonly rawSpeed: number;
  readonly wpm: number;
  readonly cpm: number;
  readonly bestSpeed: number;
  readonly consistency: number;
  readonly speedTimeline: readonly SpeedSample[];
  readonly errorTimeline: readonly ErrorEventRecord[];
  readonly completed: boolean;
  readonly startedAt: string; // ISO-8601
  readonly finishedAt: string; // ISO-8601
  readonly scoringVersion: number;
}
```

### 5.4 自动上榜与幂等切换玩家昵称事务（PRD 13.5 / 14.2 / 18.3）
- 当一次练习完成（`completed === true`）时，`SessionCompletionService` 在单个 IndexedDB 读写事务中：
  1. 写入 `practice_sessions`（若为游戏模式则同时写入 `game_results`）。
  2. 以当前 `UserSettings.activePlayerName` 自动创建或更新对应的 `leaderboard_entries`（通过 `sessionId` 唯一索引防止重复生成多条记录）。
  3. 更新 `daily_progress`（累加有效 `practiceSeconds`、判断 `Daily Goal` 与 `Daily Quests` 是否达成、更新 `streakCount`）。
  4. 评估并解锁符合条件的 `achievements`。
- 当用户在成绩结算页点击 **`Switch Player / Edit Name`** 修改昵称（如从 `Player 1` 改为 `Alice`）时：
  - 事务原子更新当前 `PracticeSession.playerName` 及关联 `LeaderboardEntry.playerName` 为 `Alice`，并将 `Alice` 存入 `UserSettings.activePlayerName` 与 `knownPlayerNames` 列表。

---

## 6. 项目代码目录结构与模块化独立运行设计 (Directory Layout & Standalone Execution)

严格遵循 PRD 第 20 章目录结构，并为每个核心模块补充独立 CLI / Sandbox 入口：

```text
type-orbit/
├── public/
│   ├── content/                 # 按语言+分类拆分的 200-300 篇权威语料静态分片
│   ├── icons/
│   ├── sounds/
│   └── manifest.webmanifest
├── scripts/
│   └── validate-corpus.ts       # 构建期语料库完整性、数量 (200-300) 与元数据校验脚本
├── src/
│   ├── app/                     # App 根组件、路由配置、全局快捷键与 ThemeProvider
│   ├── pages/                   # 五大一级页面 + Results 结算页 + DevSandbox 独立测试页
│   ├── components/
│   │   ├── layout/              # TopNavbar, PlayerSwitcher, FocusModeHeader, MobileNotice
│   │   ├── typing/              # InPlaceTextViewport, FloatingImeTextarea, ErrorBadge, LiveMetricsBar
│   │   ├── game/                # RaceTrackCanvas, ChaseRoadCanvas, ComboMeter, SurvivalTimerBar
│   │   ├── charts/              # SpeedLineChart, CalendarHeatmap, TrendChart
│   │   └── ui/                  # 基础设计系统原子组件 (Button, Card, Dialog, Select, Tabs, Toast)
│   ├── engine/                  # 100% 纯 TypeScript 核心引擎 (无 React/DOM 依赖)
│   │   ├── input/               # 按键过滤、IME 状态判定纯函数 + CLI
│   │   ├── typing/              # TypingStateMachine 状态机 + CLI
│   │   ├── matcher/             # TextMatcher, Unicode 分词, 前缀截断容错 + CLI
│   │   ├── scoring/             # WPM, 混排 CPM, Accuracy, Consistency 计算器 + CLI
│   │   ├── timing/              # 单调时钟累加与失焦暂停计算器 + CLI
│   │   └── games/               # Classic, Race Ghost 插值, Challenge 积分, Chase 追逐物理模型 + CLI
│   ├── features/                # 各业务域控制器与视图容器
│   │   ├── classic/
│   │   ├── race/
│   │   ├── challenge/
│   │   ├── chase/
│   │   ├── library/             # 语料检索、TXT/MD 导入清理、长文分段器
│   │   ├── leaderboard/
│   │   ├── progress/
│   │   ├── achievements/
│   │   └── settings/
│   ├── content/
│   │   ├── english/
│   │   ├── chinese/
│   │   └── metadata/
│   ├── storage/                 # IndexedDB 事务封装、localStorage 适配器、JSON 导入导出校验器
│   ├── hooks/
│   ├── types/
│   ├── utils/
│   └── styles/
├── tests/
│   ├── unit/                    # Vitest 单元测试 (覆盖率 >= 90%)
│   ├── integration/             # IndexedDB + Controller 集成测试
│   └── e2e/                     # Playwright 跨端 (Desktop/Tablet/Mobile) E2E 测试
├── eslint.config.js             # 强制 max-lines-per-function <= 30, complexity <= 10
├── stryker.config.json          # StrykerJS 变异测试配置 (阈值 >= 85%)
├── package.json
├── tsconfig.json
└── vite.config.ts
```

### 6.1 模块独立手动调用规范（Standalone Invocation）
1. **核心引擎模块 CLI 调用**：
   - `src/engine/` 下的每个子模块（`matcher`, `scoring`, `typing`, `games`, `library/segmenter`）均提供 `cli.ts`，支持通过 `npx tsx src/engine/<module>/cli.ts --help` 查看完整参数说明并直接传入 JSON / 命令行参数运行验证。
   - 示例：
     `npx tsx src/engine/scoring/cli.ts --lang zh --cjk 120 --alnum 15 --errors 2 --attempts 137 --duration-sec 60`
     输出标准化的 JSON 计算结果：`{ "cpm": 123, "accuracy": 98.5, "standardUnits": 49.2 }`。
2. **前端特性独立沙盒 UI（Isolated Manual Test UI）**：
   - 提供开发调试路由 `/#/dev-sandbox`，支持在隔离环境中单独挂载并测试：
     - `Typing Viewport & IME Follower Sandbox`（实时显示隐藏 `textarea` 坐标框与 IME 事件日志）
     - `Race & Chase Canvas Physics Sandbox`（手动拖动滑块测试不同 WPM/CPM 和 Boost 下的车辆动画帧率）
     - `Import & Segmentation Sandbox`（测试 `.txt` / `.md` 清理与长文断句切分效果）

---

## 7. 性能、离线 PWA 与质量门禁策略 (Performance, PWA & Quality Gauntlet)

### 7.1 输入零延迟与渲染隔离
- **输入响应预算（Input Latency Budget）**：单次 `input` 或 `compositionend` 事件的纯状态机计算耗时必须 **`< 1.5 ms`**。
- **DOM 渲染优化**：
  - 打字主视图采用**虚拟窗口化行渲染（Windowed Line Rendering）**：无论文章多长，DOM 中仅渲染当前行、前 1 行和后 3 行（共 5 行可见区域），使用 `React.memo` 按字符槽位状态精确更新，彻底杜绝打字时整篇数百个字符节点重渲染。
  - Race 与 Chase 的 2D 动画区域与主文本区通过独立的 React 组件树解耦，动画帧仅更新车辆元素的 CSS `transform: translate3d(...)` 或独立 `<canvas>`，绝不触发主文本区 React Reconciliation。

### 7.2 离线 PWA 与 Cloudflare Pages 部署
- 构建产物为 100% 纯静态文件（`dist/`），通过 Cloudflare Pages 托管，配置 `_redirects`（`/* /index.html 200`）支持 SPA 路由。
- 使用 `vite-plugin-pwa`（Workbox `GenerateSW`）：
  - **预缓存（Precache）**：应用外壳（HTML / JS / CSS / 字体 / 音效）与 `manifest.json` 元数据目录。
  - **运行时缓存（Runtime Cache - CacheFirst）**：`public/content/*.json` 语料分片，一旦访问或后台预热下载后即可永久离线练习。

### 7.3 自动化质量门禁配置 (Automated Quality Gauntlet)
每次代码变更必须通过以下全部自动化检查：
1. **Typecheck**: `npm run typecheck` (`tsc --noEmit`，0 错误，0 `any`)
2. **Linter & Complexity**: `npm run lint` (`eslint`，强制规则：`complexity: ["error", 10]`, `max-lines-per-function: ["error", { "max": 30, "skipBlankLines": true, "skipComments": true }]`，0 警告)
3. **Unit & Integration Tests**: `npm run test:coverage` (Vitest，行覆盖率、分支覆盖率、函数覆盖率均 **>= 90%**)
4. **Mutation Testing**: `npm run test:mutation` (StrykerJS 对 `src/engine/**` 及核心业务逻辑执行变异测试，Mutation Score **>= 85%**)
5. **E2E Browser Tests**: `npm run test:e2e` (Playwright 模拟真实键盘英文打字、中文 IME `compositionstart/update/end` 整词与部分错字回退、四种游戏模式结算、`.txt/.md` 导入、跨视口 Desktop `1440x900` / Tablet `1024x768` / Mobile `390x844` 响应式表现)
