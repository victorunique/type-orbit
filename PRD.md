# Type Orbit — Product Requirements Document

**Version:** 1.1 (Classic-Focused Scope Revision)  
**Status:** Product Design Specification  
**Product Name:** Type Orbit  
**Project Directory:** `type-orbit`  
**Product Type:** Browser-based Classic Typing Practice App  
**UI Language:** English  
**Typing Languages:** English and Simplified Chinese  
**Primary Platform:** Desktop / Laptop  
**Secondary Platform:** Tablet with Physical Keyboard  
**Hosting:** Cloudflare Pages  
**Architecture:** Client-side Only  
**Backend / Authentication / AI Services:** Not Required

> **v1.1 范围修订说明**：经实际体验评估，移除原设计中的 `Race`、`Challenge`、`Chase` 三种游戏模式及相关 Ghost Replay / Game Score 体系，产品聚焦纯粹高效的 **Classic** 打字练习体验。Play 首页重构为 4 张 Classic 核心卡片（`Passage`、`Time`、`Focus`、`Custom`），排行榜改为按 Classic 练习类型筛选，成就与每日任务同步对齐 Classic。原第 9 / 10 / 11 章及 Ghost 相关章节已归档废弃。

---

# 1. 产品概述（Product Overview）

## 1.1 产品定义

Type Orbit 是一款面向英文和中文用户的浏览器打字练习与轻量游戏应用。

产品以高质量文本输入训练为基础，将实时输入反馈、速度与准确率统计、个人竞速、追逐游戏、任务挑战、精选阅读内容和本地成绩管理相结合。

用户既可以通过内置的精选文章训练打字，也可以导入自己的文章、学习资料或其他文本内容。

Type Orbit 不需要用户注册、登录或连接远程数据库。用户的文章、成绩、训练历史、排行榜和个性化设置均默认保存在当前浏览器中。

### 产品口号

**Find your rhythm. Beat your best.**

### 产品使命

让中英文打字训练成为一种既有实际学习价值，又具有持续挑战性与娱乐性的日常活动。

## 1.2 核心产品价值

产品提供五项主要价值：

1. **Improve Typing Skills**：提高中英文打字速度、准确率及稳定性。
2. **Learn While Typing**：通过有价值的文章、知识与语言材料进行打字练习。
3. **Make Practice Fun**：通过赛车、追逐、连击、倒计时及任务机制增加练习乐趣。
4. **Track Personal Growth**：通过个人纪录、趋势图、历史成绩和本机排行榜展示长期进步。
5. **Stay Private and Simple**：无需账号、无需后台服务，数据保存在浏览器本地。

## 1.3 目标用户

**Primary Users**

- 希望提升英文打字速度与准确率的用户。
- 使用拼音、五笔或其他中文输入法，想提高中文输入能力的用户。
- 需要经常通过键盘进行文字输入的学生、职场人士和技术工作者。
- 喜欢通过小游戏和挑战保持练习动力的用户。

**Secondary Users**

- 希望通过打字熟悉英文单词、句子和实用表达的语言学习者。
- 希望练习自己准备的文章、笔记或学习资料的用户。
- 使用同一台电脑进行独立练习的家庭成员。

## 1.4 产品边界

Type Orbit 不提供：

- 用户注册与账号登录。
- 云端用户资料与同步。
- 全球在线排行榜。
- 实时多人联网竞技。
- AI 文本生成、AI 评分或 AI 聊天。
- 后端 API、数据库服务器和身份认证服务。
- 不依赖账户即可实现的本地功能之外的跨设备自动同步。
- 移动手机上的虚拟键盘作为主要训练方式。

所有核心练习和游戏逻辑必须能够在浏览器本地执行。

---

# 2. 产品设计原则（Product Design Principles）

## 2.1 Typing First, Gaming Second

打字练习始终是核心，游戏动画只是辅助。

练习期间，用户应能够把大部分注意力放在文本输入上。

动态视觉效果不能遮挡原文、影响输入法候选窗口，或导致文字区域频繁移动。

## 2.2 English Interface, Bilingual Content

所有导航、按钮、状态、菜单、设置、提示、结果和游戏规则使用英文。

用户练习的文本可以是英文或简体中文。

例如：

- 导航显示 `Library`。
- 中文分类显示 `Chinese`。
- 中文文章标题和内容保留原始中文。
- 中文练习速度显示 `CPM`。
- 英文练习速度显示 `WPM`。

产品不需要提供中文界面翻译。

## 2.3 Input Method Agnostic

中文输入法完全中立。

用户可以使用拼音、五笔、双拼、注音或系统支持的其他输入方式。

系统不识别、记录、限制或比较输入法类型。

所有中文打字训练统一依据**输入法最终提交的文本**进行比较、速度计算和成绩统计。

产品界面不显示输入法分类，不建立输入法排名，也不根据输入法调整成绩。

## 2.4 Privacy by Default

用户的数据默认保存在浏览器本地。

自定义文章在本地解析和保存，不上传至远程服务器。

应用不依赖第三方账户服务或数据分析平台。

## 2.5 Meaningful Progress

优先通过真实练习进步激励用户，而不是仅依赖虚拟积分。

核心激励包括：

- Personal Best
- Ghost Challenge
- Daily Goal
- Practice Streak
- Achievements
- Progress History

## 2.6 Fair and Transparent Scoring

统计规则必须明确、一致、可重复。

不同语言、练习模式、时间限制与文本难度应采用合理的分组策略。

中文 CPM 与英文 WPM 不放在同一个速度排行榜中直接比较。

## 2.7 Keyboard-friendly Interaction

主要操作应能够通过物理键盘完成。

鼠标可用于页面导航、内容选择和设置操作，但用户进入练习后不应需要反复使用鼠标。

默认提供与中文输入法兼容的全局练习快捷键（仅在非输入法组合 `Composing` 状态下生效）：

- **快速重开（Restart Session）**：`Tab`（或 `Tab + Enter`）。
- **暂停 / 继续（Pause / Resume）**：`Esc`（若当前处于输入法 `Composing` 状态，按 `Esc` 仅取消当前输入法候选词组合，不触发游戏暂停）。

---

# 3. 信息架构（Information Architecture）

## 3.1 主导航结构

Type Orbit 使用五个一级导航入口。

| Navigation | 功能 |
|---|---|
| Play | 选择打字练习与游戏模式 |
| Library | 浏览内置文章与管理个人内容 |
| Leaderboard | 查看本地保存的成绩排行 |
| Progress | 查看个人训练历史、统计与成就 |
| Settings | 管理偏好、显示、音效与本地数据 |

首页默认进入 `Play`。

### Play

包含四种主要游戏模式：

- Classic
- Race
- Challenge
- Chase

### Library

包含：

- Explore Library
- My Library
- Favourites
- Continue Reading
- Import Text

### Leaderboard

包含：

- Best Speed
- Highest Accuracy
- Best Game Score
- Personal Records

### Progress

包含：

- Overview
- History
- Statistics
- Achievements
- Daily Goals

### Settings

包含：

- General
- Typing
- Appearance
- Sound
- Data & Privacy

## 3.2 全局导航规则

在桌面浏览器中，导航使用水平顶部导航栏。

打字练习进行时，可切换至低干扰界面，减少导航区域的视觉权重。

退出正在进行的练习时，如果当前进度尚未完成，应显示确认信息：

**Leave this session? Your current progress will not be saved as a completed result.**

已完成的成绩不受影响。

---

# 4. 整体 UI/UX 设计规范

## 4.1 视觉风格

Type Orbit 应采用现代、简洁、略带游戏感的视觉语言。

推荐：

- 深色和浅色主题。
- 柔和的圆角卡片。
- 清晰的排版层级。
- 适度留白。
- 柔和的动画。
- 少量强调色。
- 不依赖复杂 3D 场景。
- 不采用过度拟物化的旧式打字软件界面。

### 主题

**Dark Theme**

推荐默认主题。适合集中注意力进行练习。

**Light Theme**

适合明亮环境与长时间阅读。

**System Theme**

根据操作系统偏好自动切换。

## 4.2 建议的语义颜色

| Element | Semantic Style |
|---|---|
| Correct Text | Green |
| Incorrect Text | Red |
| Untyped Text | Muted Grey |
| Current Character | Highlight + Caret |
| Active Control | Primary Accent |
| Positive Result | Green |
| Warning | Amber |
| Inactive Control | Neutral Grey |

颜色必须配合必要的文字或形状变化，不能作为唯一的信息表达方式。

## 4.3 字体

界面字体建议采用适合英文 UI 的现代无衬线字体。

打字区域需要优先考虑文字辨识度。

英文内容可选择等宽字体或适合打字训练的字体。

中文内容必须使用清晰、易辨认的汉字字体，不能为了追求英文等宽效果而牺牲中文显示质量。

用户可以调整：

- Text Size
- Line Height
- Text Width
- Caret Style
- Theme

## 4.4 响应式适配

**Desktop / Laptop**

完整支持全部功能。

**Tablet**

支持内容浏览、排行榜与统计。

接入物理键盘后支持完整的打字练习。

**Mobile Phone**

以介绍页面为主，提示：

**Type Orbit works best with a physical keyboard. Please use a desktop, laptop or tablet with a keyboard.**

手机页面不作为正式打字练习的目标平台。

不应只根据设备屏幕尺寸判断用户是否使用物理键盘。平板应允许用户尝试进入练习。

---

# 5. 打字引擎（Typing Engine）

打字引擎是 Type Orbit 最重要的基础模块。

所有游戏模式使用同一个打字引擎，确保输入处理和基础统计规则保持一致。

## 5.1 核心职责

打字引擎负责：

- 加载目标文本。
- 接收键盘和输入法提交的文字。
- 对比目标文本与实际文本。
- 维护输入位置。
- 识别错误。
- 支持错误修正。
- 记录输入时间。
- 计算速度。
- 计算准确率。
- 产生实时输入事件。
- 判断练习完成状态。
- 输出统一的成绩数据。

游戏模式不直接处理浏览器原始键盘事件。

## 5.2 输入方式

打字引擎使用真实的 HTML 输入控件接收文本。

推荐使用一个始终保持焦点、大小设为 `1x1px`（或全透明无边框）的隐藏 `textarea`，并通过计算当前等待输入字符（`Current` 状态字符）的 DOM 几何坐标，**实时动态定位跟随当前光标位置**，从而确保系统中文输入法（IME）候选词悬浮窗口始终紧贴当前打字位置的正下方弹出，避免用户视线在正文与屏幕角落之间来回跳跃。

不能仅使用全局 `keydown` 事件作为文字输入来源。

原因是中文输入法需要经过文字组合和候选确认过程，普通按键事件不等于最终提交的汉字。

输入处理需要关注：

- `beforeinput`
- `input`
- `compositionstart`
- `compositionupdate`
- `compositionend`
- `keydown`

其中 `input` 和最终提交的文本状态用于确认实际文字变化。

组合事件负责识别输入法正在构造候选文字的阶段。

## 5.3 中文输入法处理

### 核心规则

中文打字练习仅判断最终提交的中文字符。

例如，目标文本：

`今天的天气很好。`

无论用户使用五笔还是拼音，只要最终提交：

`今天的天气很好。`

就应得到相同的文本匹配结果。

### 输入法组合期间

用户正在输入拼音或五笔编码时：

- 不把临时编码当成目标文本进行评分。
- 不把组合中的拼音字母当成英文打字进度。
- 不将候选选择过程计为已完成汉字。
- 不因为输入法组合过程产生红色错误提示。
- 不通过错误的快捷键处理打断候选窗口。

### 文字提交之后

当输入法提交一个或多个汉字时：

- 读取实际提交的文本。
- 按照字符顺序与目标文本比较。
- 更新正确输入位置。
- 更新错误统计。
- 更新速度。
- 更新游戏进度。

一次提交多个汉字时，仍逐字符评估正确性，而不是将整次提交视为一个字符。

在 `Correct Before Continue` 模式下，当单次输入法提交（commit）包含多个字符且存在部分错误时，采用**严格前缀截断 + 整块回退**规则：

- 从左至右逐字符与目标文本比对，前缀中连续正确的字符正常推进并标记为 `Correct`。
- 一旦遇到本次提交中的第一个错误字符，该错误字符以及本次提交中排在它后面的所有剩余字符均被拦截，并一并标记为 `Incorrect` 停留在待修正错误缓冲区中。
- 用户必须按 `Backspace` 将错误缓冲区中的字符逐一删除清空后，才能继续向前推进后续文本。

### 输入法相关限制

不要求用户选择输入法。

不显示 `Wubi`、`Pinyin` 等选项。

不进行输入法性能排名。

不把物理按键次数作为中文速度的主要指标。

### 特殊事件处理

需要兼容输入法确认时使用的 Enter、Space、数字选择键等行为。

尤其需要避免将用于确认候选词的 Enter 错误识别为暂停、重启或提交成绩的游戏快捷键。

## 5.4 练习文本显示

打字区域采用 **In-place Typing** 设计。

即用户看到的目标文本本身会随着输入实时改变样式。

文本分成五类视觉状态：

| State | Description |
|---|---|
| Untyped | 尚未输入 |
| Correct | 当前输入正确 |
| Incorrect | 当前输入错误 |
| Current | 当前等待输入的位置 |
| Corrected | 曾经输错、现已修正 |

当发生输入错误（`Incorrect`）时：

- 目标文本中对应位置的原文字符直接变为红色高亮背景/红色文字（保持原文行高和字符间距绝对稳定，不因打错字导致正文排版跳动）。
- 同时在当前错误字符槽位的正上方（或正下方）以轻量悬浮小字角标展示用户实际误输入的字符（包含多字词提交被拦截的错字序列），随用户按下 `Backspace` 实时消退。

Corrected 在视觉上可以与 Correct 一样显示为绿色。

但是历史错误事件必须保留，用于准确率与错误统计。

## 5.5 错误处理

默认开启：

**Correct Before Continue**

即用户必须修正当前错误后，才能继续推进正确进度。

行为如下：

1. 用户输入正确字符，位置前进。
2. 用户输入错误字符，显示红色错误提示。
3. 错误字符保留在当前输入状态。
4. 用户按 Backspace 删除错误内容。
5. 用户重新输入正确字符。
6. 文字变绿，进度继续。
7. 错误历史仍然记录此次错误。

### 可选模式

**Allow Mistakes**

允许用户保留错误并继续输入。

未修正错误在最终结果中计为错误。

此模式适合测量自然输入速度和流畅程度。

不同错误策略产生的成绩必须在记录中标明，不应未经区分便直接用于严格排行榜比较。

## 5.6 文本匹配规则

默认采用严格匹配。

英文大小写、数字和标点需要按文章要求输入。

中文采用最终提交字符匹配。

建议提供明确的可选设置：

- Case Sensitive
- Include Punctuation
- Normalise Spaces
- Chinese Punctuation Mode

其中中文标点可以选择严格匹配或预先定义的兼容匹配规则。

任何规范化都必须在练习开始前确定，不能在进行中自动改变。

不得随意将简体中文转换成繁体中文，或将两个语义不同的汉字视为相同。

Unicode 字符处理应考虑组合字符与可见字符边界，避免一个可见字符被错误拆成多个进度单位。

## 5.7 输入限制

正式计分的练习需要限制以下行为：

- 大段粘贴输入。
- 自动填充文本。
- 拖放文字。
- 程序化一次性批量输入
- 在练习过程中直接替换整个输入内容。

允许用户通过正常输入法一次提交多个中文字。

系统不应因为正常中文输入法的批量提交而误判作弊。

由于产品完全运行在用户浏览器本地，不能保证防止人为篡改成绩。防粘贴规则主要用于维持正常练习体验，不构成安全级别的反作弊系统。

---

# 6. 统一计时与成绩统计（Scoring System）

## 6.1 开始计时

用户进入练习后，计时器默认处于 Ready 状态。

显示：

**Start typing to begin**

计时启动遵循严格的**有效输入触发规则**：

- 按下任何修饰键或功能键（如 `Shift` 切换中英文输入法、`Ctrl`、`Alt`、`Meta`、`CapsLock`、`Tab`、`Esc`、方向键等）**绝不启动计时**。
- 只有当打字引擎接收到**首个 `compositionstart` 事件**（用户开始键入第一个中文拼音或五笔编码）或**首个可打印字符的 `beforeinput` 事件**时，计时器才正式启动。
- 进度与有效字数统计则在字符实际完成比对（英文按键提交或中文 `compositionend` 提交）后实时更新。

## 6.2 英文速度：WPM

英文主要使用 WPM（Words Per Minute）。

采用标准化的字符折算方式：

`WPM = Correct Characters / 5 / Elapsed Minutes`

这里的正确字符数应包含按当前练习规则正确推进的空格及标点。

不以实际英文单词数量直接作为 WPM 的计算依据。

## 6.3 中文速度：CPM

中文主要使用 CPM（Characters Per Minute）。

针对纯中文及含少量英文单词、数字的中英混排中文文章，采用统一的有效字符折算公式：

`CPM = (Correct Chinese Characters + Correct Alphanumeric Characters / 5) / Elapsed Minutes`

计算规则：

- 每个正确输入的汉字（CJK 统一表意文字）计为 `1` 个标准单位。
- 中文文章中夹杂的正确输入的英文字母或数字（ASCII Alphanumeric），每 `5` 个字符折算为 `1` 个标准单位（计算过程保留浮点数精度，展示时四舍五入为整数）。
- 默认不将空格和标点符号计入中文 CPM 的分子，但必打标点仍须按练习规则输入，并正常参与准确率与错误统计。

英文和中文速度使用不同单位，并且分别显示和保存。

不进行中文 CPM 与英文 WPM 的直接数值排名。

## 6.4 准确率

建议显示：

**Accuracy**

以首次提交时逐字符评估的正确比例为核心。

`Accuracy = First-attempt Correct Characters / Total Evaluated Character Attempts × 100%`

对于一个输入法一次提交多个汉字的情况，应对提交结果逐字符评估。

修正后的最终文本正确，不应抹去之前的错误记录。

重复删除操作不应简单地全部算作字符错误。需要区分：

- 错误字符输入。
- 删除操作。
- 修正后重新输入。
- 正常文本编辑。

为保持统一，错误尝试按照明确的逻辑位置及实际提交内容记录；同一个字符经过删除重新输入，属于新的尝试。

## 6.5 其他统计

每次练习还需要记录：

| Metric | 含义 |
|---|---|
| Raw Speed | 不扣除错误影响的输入速度 |
| Net Speed | 根据正确文本进度计算的有效速度 |
| Accuracy | 首次输入正确比例 |
| Duration | 实际练习时间 |
| Completion | 文本完成比例 |
| Errors | 错误输入统计 |
| Corrections | 修正操作统计 |
| Consistency | 速度稳定程度 |
| Best Speed | 本次观察到的最高短时速度 |
| Average Speed | 平均有效速度 |

Consistency 应基于固定时间窗口的速度波动计算，短时停顿和极少量样本需要特殊处理，避免产生误导性百分比。

## 6.6 计时器实现

使用浏览器单调钟计算实际时间。

不依赖 `setInterval` 的触发次数作为真实时间。

页面进入后台、失去焦点或发生系统休眠时，需要根据练习模式采用统一且公开的规则。

默认规则：

- Classic Passage：允许自动暂停。
- Casual Race：失焦暂停双方进度。
- Timed Challenge：根据模式规则继续计时或结束当前尝试。
- Chase：失焦暂停整局游戏，避免只暂停玩家或只暂停目标。

所有计时暂停行为需要明确反馈。

## 6.7 成绩可比性

排行榜必须考虑以下条件：

- Language
- Game Mode
- Duration
- Passage ID（按模式区分绑定策略）
- Difficulty
- Error Policy
- Scoring Version

不同条件的成绩不能无条件混合排名：

- **Time 定时模式（如 15s / 30s / 60s / 120s）**：由于支持打完一篇后自动接续下一篇（跨文章练习），其排行榜与历史最佳对比按 `Language + Game Mode + Duration + Difficulty + Error Policy + Scoring Version` 聚合排名，不要求单篇 `Passage ID` 完全一致。
- **Passage 整篇模式与 Race 真实 Ghost 模式**：严格绑定单一 `Passage ID`（及 `passageHash`），确保相同文章下的竞速与纪录绝对公平。

每次保存结果时，记录计分规则版本，以便以后修改算法时保留历史数据含义。

---

# 7. Play — 游戏模式

## 7.1 模式选择页面

Play 首页展示四张主要游戏模式卡片。

每张卡片包含：

- 游戏名称。
- 简短介绍。
- 视觉图标或插图。
- 历史个人最好成绩。
- `Play Now` 操作。
- 相关的语言和难度选项。

### 模式

**Classic**

*Focus on accuracy, speed and rhythm.*

**Race**

*Race against your personal best.*

**Challenge**

*Complete missions and push your limits.*

**Chase**

*Type fast. Close the gap. Catch the thief.*

---

# 8. Classic Mode — 经典打字训练

## 8.1 模式定位

Classic 是 Type Orbit 的基础训练模式。

用户通过持续输入英文或中文内容，提高速度、准确率和输入稳定性。

界面强调文字与统计数据，不使用复杂游戏动画。

## 8.2 训练类型

### Time

用户选择固定练习时间：

- 15 Seconds
- 30 Seconds
- 60 Seconds
- 120 Seconds

时间结束后自动生成成绩。

若用户在时间结束前完成当前文本，可自动接续同一内容集合中的下一个片段。

### Passage

用户完整输入一篇文章。

文章完成后结束练习。

计时不设固定上限。

### Custom

使用用户提供的文本进行练习。

可以来自：

- 粘贴内容。
- 上传文件。
- My Library。
- 已收藏文章。

### Focus

适合低干扰训练。

可隐藏实时分数、倒计时和部分视觉反馈，练习结束后再显示结果。

## 8.3 练习前设置

用户可以选择：

- Language
- Practice Type
- Duration
- Content Source
- Category
- Difficulty
- Error Policy

系统应记住上一次使用的配置。

## 8.4 练习中 UI

页面从上至下排列：

1. 顶部简洁导航。
2. 当前模式、语言和时间设置。
3. 实时速度、准确率和时间统计。
4. 主要文本区域。
5. 当前输入进度条。
6. 键盘快捷键提示。

主文本区域必须占据视觉中心。

建议同时展示三到五行文本，当前行尽量保持在稳定的位置。

## 8.5 完成条件

Time 模式在倒计时结束后完成。

Passage 模式在文章全部正确完成或按允许错误策略到达结尾后完成。

用户主动退出时不生成正式完成成绩。

部分练习进度可作为草稿保留，但不能与正常完成成绩混淆。

## 8.6 用户反馈

完成后显示：

- WPM / CPM
- Accuracy
- Duration
- Errors
- Corrections
- Speed Chart
- Previous Best Comparison

并提供：

- Try Again
- Next Passage
- Switch Player / Edit Name
- View Details

---

# 9. Race Mode — 个人竞速

## 9.1 模式定位

Race 将打字进度转换成赛车竞速。

主要竞争对手不是联网玩家，而是用户自己的历史成绩。

游戏完全本地运行。

## 9.2 对手类型

### Race My Best

与个人最好成绩比赛。

### Race My Last

与最近一次符合条件的有效成绩比赛。

### Target Speed

与预设速度目标比赛。

英文目标使用 WPM。

中文目标使用 CPM。

### Ghost Replay

回放某次真实练习的时间进度曲线。

Ghost 应根据历史完成进度随时间移动，而不是仅根据历史平均速度匀速前进。

## 9.3 核心游戏画面

比赛界面包含：

- 当前文章。
- 用户赛车。
- Ghost 赛车。
- 进度轨道。
- 用户当前速度。
- 对手进度。
- 剩余距离。
- 当前领先或落后状态。

文字区域仍然是核心。

赛车轨道可以放在文本上方，以较小比例展示。

## 9.4 比赛逻辑

玩家正确输入时，根据实际正确文本进度移动赛车。

Ghost 根据保存的历史进度曲线移动。

玩家错误输入时：

- 不增加正确进度。
- 玩家可以进行修正。
- Ghost 按比赛时间规则继续运动。

不应该让错误直接导致赛车大幅倒退。

## 9.5 公平性规则

真实 Ghost 比赛必须使用相同文章与相同匹配规则。

当用户尚无有效历史时，使用 Target Speed 类型的对手。

预设速度对手与真实个人 Ghost 需要清楚区分。

对于同一篇文章的挑战，应记录具体文本版本和内容摘要，避免文章发生改变后仍错误地复用旧 Ghost。

## 9.6 结束与结果

结束时显示：

- Win / Lose
- Your Speed
- Ghost Speed
- Accuracy
- Finish Time
- Time Difference
- New Personal Best

典型反馈：

**You beat your personal best!**

**You finished 2.4 seconds ahead of your ghost.**

**Almost there! Try again.**

提供 `Race Again` 和 `Choose Another Opponent`。

---

# 10. Challenge Mode — 任务挑战

## 10.1 模式定位

Challenge 通过不同规则引导用户进行短时间、高参与度的练习。

不同挑战共享 Typing Engine，但采用不同的胜利与失败规则（已移除与 Classic Time 重合的定时竞速子模式，聚焦差异化规则挑战）。

为保证中英文跨语言计分平衡，定义统一的标准进度单位（**Standard Progress Unit, `U`**）：

- **英文**：`1 U = 5 Correct Characters`（含正常推进的空格与标点，等同于 1 标准英文词）。
- **中文**：`1 U = 2.5 Correct Chinese Character Equivalents`（按 6.3 节 CPM 分子的有效汉字当量计算）。

## 10.2 Perfect Run

目标是以尽可能少的错误完成文章。

首次出现输入错误时，本局失去 Perfect 状态，但允许继续完成练习。

默认不因一次错误直接终止游戏。

最终结果按整篇完成时的准确率与累计错误数划分为三个明确等级：

- **Perfect**：`Accuracy == 100%` 且 `Errors == 0`
- **Excellent**：`Accuracy >= 98%` 且 `Errors <= 2`
- **Completed**：完成整篇文章，且 `Accuracy < 98%` 或 `Errors > 2`

## 10.3 Survival

玩家从一段有限的剩余时间开始（初始剩余时间 `20 秒`，当前剩余时间上限 `45 秒`，单局最长生存上限 `300 秒`）。

每完成 `1 U` 的正确输入进度，获得基础奖励时间 `+1.2 秒`。

为了防止无限拖延，随生存时长增加引入衰减系数：每存活满 `30 秒`，单次奖励时间乘以衰减因子 `0.90^floor(ElapsedSeconds / 30)`。

错误不会直接扣除剩余时间，但会使玩家在修正错误前无法推进进度获取时间奖励。

游戏在剩余时间耗尽或完成目标文章后结束。

## 10.4 Combo Rush

通过连续正确输入累积 Combo 倍率（`Combo Multiplier`）：

- `0 - 9` Correct Characters：Combo `x1.0`
- `10 - 24` Correct Characters：Combo `x1.5`
- `25 - 49` Correct Characters：Combo `x2.0`
- `50 - 99` Correct Characters：Combo `x3.0`
- `>= 100` Correct Characters：Combo `x4.0`

错误输入立即中断当前连击（Combo 重置为 `0`，倍率恢复 `x1.0`）。

已达到的最高 Combo 记录在结果中。

中文 Combo 以正确提交的汉字（及有效字符）数量逐字累加；英文则以正确输入的目标字符数逐字累加。

每次输入法提交多个汉字时，逐字递增 Combo 并按每个字触发时的当前倍率计分。

## 10.5 Daily Quest

每天根据本地日期（`YYYY-MM-DD`）和确定性伪随机种子（Deterministic Seed）从内置任务池和文章库中生成 3 项每日任务，无需联网。

例如：

**Today's Missions**

- Complete a 60-second English test.
- Reach 95% accuracy in Chinese.
- Finish one passage without mistakes.

本地日期可能被用户修改，因此 Daily Quest 定位为自我激励，而非经过验证的竞赛。

每日任务进度保存在 IndexedDB 的 `DailyProgress.quests` 中。

## 10.6 统一 Challenge Score

Challenge 采用明确的定量积分模型，确保纯函数可测试：

`Challenge Score = round((Base Progress Score + Combo Bonus) × Accuracy Factor + Completion Bonus + Time Bonus)`

各分项定量定义：

- **Base Progress Score**：`Total Progress Units (U) × 100`
- **Combo Bonus**：每个正确推进的标准单位 `U` 额外获得 `(Current Combo Multiplier - 1.0) × 50` 分
- **Accuracy Factor**：`(Accuracy / 100)^2`（准确率越高，得分加成越显著）
- **Completion Bonus**：完整打完目标文章（或 Perfect Run 达成 Perfect/Excellent）获得固定奖励（`Perfect = 1000`, `Excellent = 600`, `Completed = 300`）
- **Time Bonus**：挑战成功结束时的剩余秒数 `Remaining Seconds × 15`（适用于 Survival 等带剩余时间的挑战）

每个挑战子模式有独立的排行榜分类，不把不同 Challenge 子模式的分数混在同一排名中。

---

# 11. Chase Mode — 警察追逐游戏

## 11.1 模式定位

Chase 是 Type Orbit 的特色游戏模式。

用户扮演警车驾驶者，通过持续正确输入文字追赶前方的小偷车辆。

小游戏强调持续输入、稳定速度和准确率。

## 11.2 场景设计

使用简洁的 2D 横向追逐画面。

主要元素：

- Police Car
- Thief Car
- Road
- Distance Indicator
- Remaining Time
- Typing Area

不需要 3D 图形引擎。

动画应流畅但不影响阅读。

## 11.3 核心规则

初始状态下小偷车辆位于警车前方。

用户通过正确打字推动警车前进。

连续正确输入可以产生轻微加速效果。

错误输入停止正确进度，并可能短暂削弱速度增益。

小偷按照难度对应的速度前进。

警车追上小偷即获胜。

达到最长游戏时间仍未追上时，本局失败。

## 11.4 速度模型

使用统一且可量化的游戏距离与进度模型：

**Player Virtual Distance Delta ($\Delta D$) = $\Delta \text{Base Virtual Meters} \times \text{Combo Boost Factor}$**

跨语言虚拟距离（虚拟米，`m`）映射基准：

- **英文**：每正确输入 `1` 个字符（即 `0.2 WPM` 词当量），基础推进 `1.0 m`（因此 `1 标准词 = 5 字符 = 5.0 m`）。
- **中文**：每正确输入 `1` 个有效汉字当量（按 6.3 节 CPM 分子计算），基础推进 `2.0 m`（因此 `2.5 汉字当量 = 5.0 m`）。

小偷车辆以恒定速度 $V_{\text{thief}}$ 前进，初始领先警车距离为 $D_{\text{gap}, 0}$。任意时刻 $t$ 警车与小偷的剩余距离为：

`Remaining Gap(t) = max(0, Initial Gap + Thief Distance(t) - Police Distance(t))`

当 `Remaining Gap(t) == 0` 时，警车成功追上小偷，立即判定获胜。

## 11.5 Combo Boost

用户连续正确输入可积累 Boost 档位，对新增正确输入产生的虚拟推进距离提供倍率加成：

- **Normal**：Combo `< 15`，Boost 倍率 = `1.00x`
- **Speed Boost**：Combo `15 - 39`，Boost 倍率 = `1.08x`
- **Super Boost**：Combo `>= 40`，Boost 倍率 = 当前难度允许的 `Max Boost`（`1.10x - 1.20x`）

Boost 仅影响警车在追逐场景中的虚拟推进速度，绝不改变真实统计的 WPM / CPM。

Boost 上限受控（最高不超过 `1.20x`），不会让用户通过偶然一次连击无视实际输入能力。

## 11.6 错误惩罚

错误行为产生以下影响：

- 暂停警车推进（在修正错误前无法获得新的前进距离）。
- 当前 Combo 归零，Boost 立即回落至 `Normal (1.00x)`。

默认不倒退警车已行驶的虚拟距离，不因一个错误使此前的大量进度归零。

## 11.7 难度等级

提供四个经过中英文双语平衡的定量难度等级：

| Difficulty | 小偷速度 ($V_{\text{thief}}$) | 等效追平门槛 (EN / ZH) | 初始距离 ($D_{\text{gap}, 0}$) | 最长追逐时间 ($T_{\text{max}}$) | Super Boost 上限 |
|---|---|---|---|---|---|
| **Easy** | `150 m/min` (`2.5 m/s`) | `> 30 WPM` / `> 75 CPM` | `40 m` | `90 s` | `1.20x` |
| **Normal** | `250 m/min` (`4.17 m/s`) | `> 50 WPM` / `> 125 CPM` | `60 m` | `90 s` | `1.15x` |
| **Hard** | `350 m/min` (`5.83 m/s`) | `> 70 WPM` / `> 175 CPM` | `75 m` | `75 s` | `1.12x` |
| **Expert** | `450 m/min` (`7.5 m/s`) | `> 90 WPM` / `> 225 CPM` | `90 m` | `60 s` | `1.10x` |

追逐模式专属游戏积分（`Game Score`）定量公式：

`Chase Game Score = round((Police Distance Travelled × 5 + (Outcome == 'Caught' ? 1000 + Remaining Seconds × 20 : 0) + Best Combo × 5) × Difficulty Multiplier)`

其中 `Difficulty Multiplier`：`Easy = 1.0`, `Normal = 1.25`, `Hard = 1.5`, `Expert = 2.0`。

## 11.8 游戏反馈

游戏过程可以出现：

**You're closing in!**

**Speed Boost!**

**Keep going!**

**Almost caught!**

结束时：

**Thief Caught!**

或：

**The Thief Escaped!**

结果需要显示真实打字成绩，而不只是追逐成功与否。

## 11.9 游戏结果

包含：

- Outcome
- Difficulty
- Final Distance
- Capture Time
- Best Combo
- Game Score
- WPM / CPM
- Accuracy

追逐模式的游戏分数与真实打字速度应分别保存。

---

# 12. Typing Library  内容库

## 12.1 模块定位

Typing Library 为用户提供高质量的练习内容，并支持用户维护自己的文本资料。

内容库是 Type Orbit 的主要核心模块之一。

它不仅提供打字原文，也通过有价值的阅读内容增强产品的长期使用价值。

## 12.2 内容来源

包含两种主要类型：

**Built-in Library**

由应用预先提供的精选文章。

**My Library**

由用户自行粘贴、上传、编辑和保存的文章。

## 12.3 内置文章规模

正式内容库硬性要求包含 **200 - 300 篇**经过审校的高质量文章。

英文和中文分别维护独立的文章集合（例如英文 100 - 150 篇，中文 100 - 150 篇，全面覆盖 8 大分类与 4 种长度梯度）。

文章不能仅为了凑数量而重复使用无意义的测试句子。

内容来源规范：

- **开源与公有领域经典语料库**：如 Project Gutenberg 公有领域名著节选、经典古诗文与现代名篇佳作、CC-BY / CC0 开放许可百科与科普语料。
- **互联网公开可访问的权威信息源**：精选自权威新闻机构、知名科技/学术/商业期刊专栏、高质量技术博客与官方开发文档的公开片段。
- 所有选文必须经过文本清洗与标点规范化校验，并在文章 Metadata 中完整标注 `Source`（来源机构/出版物）与 `Author`（作者）。

内容需要具备：

- 实用性。
- 可读性。
- 语言准确性。
- 合适的长度。
- 合理的练习难度。
- 权威性与来源可追溯性。

## 12.4 内容分类

建议使用：

- Everyday Life
- Technology
- Business
- Science
- Literature
- Quotes & Wisdom
- Language Learning
- Typing Skills

不同语言可以根据内容特点增加子分类，但一级分类尽量保持一致。

## 12.5 文章长度

推荐：

| Length | Target Practice Duration |
|---|---|
| Quick | 15–30 seconds |
| Short | 1–2 minutes |
| Medium | 3–5 minutes |
| Long | 5–10 minutes |

Estimated Duration 可根据用户历史速度动态估算。

对于新用户，使用语言对应的默认估算速度。

## 12.6 文章 Metadata

每篇文章需要保存：

- ID
- Title
- Language
- Category
- Tags
- Difficulty
- Content
- Source
- Author
- Character Count
- Estimated Duration
- Content Version
- Favourite State

内置文章应使用稳定 ID。

## 12.7 内容浏览页面

Explore Library 提供：

- Search
- Language Filter
- Category Filter
- Difficulty Filter
- Duration Filter
- Sort
- Favourite

文章卡片显示标题、语言、分类、长度、难度和简短预览。

用户可以：

- Preview
- Start Typing
- Add to Favourites

## 12.8 自定义内容导入

必须提供三种主要方式。

### Paste Text

用户将文本（如从网页、PDF、电子书或笔记软件中复制的内容）直接从剪贴板粘贴到编辑区域。

### Upload File

用户选择本地纯文本文件并进行解析。

### Saved Text

用户从 My Library 选择以前保存的内容。

### 文件支持

正式支持的文件格式仅限纯文本类格式：

- **TXT** (`.txt`)
- **Markdown** (`.md`, `.markdown`)

**不支持 DOCX 与 PDF 文件直接导入**（避免纯前端解析复杂二进制/排版文档带来的包体积膨胀、断行错乱与乱码问题；用户如需练习 Word 或 PDF 中的段落，可直接复制文本并通过 `Paste Text` 导入）。

## 12.9 导入处理流程

1. Select File (`.txt` / `.md`) or Paste Text
2. Extract & Parse Text (Markdown 可选剥离纯语法标记，仅保留正文与常规标点)
3. Clean Text
4. Preview & Edit
5. Choose Language
6. Set Title & Category
7. Save to My Library
8. Start Typing

不得在未向用户展示的情况下直接大量修改导入内容。

### 文本清理

可提供：

- Remove Extra Spaces
- Fix Line Breaks
- Strip Markdown Formatting (针对 `.md` 文件或带格式粘贴文本)
- Normalise Punctuation
- Trim Empty Lines

所有可能改变原文含义的操作应由用户确认。

## 12.10 长文章分段

对于长的自定义文章，系统可以提供：

**Split into Practice Sessions**

分段时优先考虑：

- 段落边界。
- 句子边界。
- 目标练习时长。
- 文章顺序。

应尽量避免把中文词组或英文单词从中间切断。

用户可以逐段练习，不需要每次重新输入整篇文章。

## 12.11 Continue Reading

长文章支持保存进度。

例如：

**Part 3 of 8**

显示：

- Completed Parts
- Remaining Parts
- Overall Progress
- Last Practised
- Continue Typing

长文章的阅读进度与打字练习成绩分别管理。

只有完整完成的片段才能被标记为已完成。

## 12.12 内容库与游戏模式集成

内置和用户文章都能用于：

- Classic
- Race
- Challenge
- Chase

但不同模式需要检查文章长度、语言与游戏规则是否兼容。

部分挑战可能仅允许指定的文章集合。

自定义内容的排名与其他内容的排名分开处理。

---

# 13. Results — 成绩页面

## 13.1 页面目标

成绩页面应同时实现三种目的：

1. 准确反馈本次表现。
2. 显示相对历史的进步。
3. 鼓励开始下一次练习。

## 13.2 主要信息

成绩页面顶部显示最重要的速度指标。

英文：

**72 WPM**

中文：

**108 CPM**

并展示：

- Accuracy
- Duration
- Errors
- Corrections
- Consistency
- Completion

## 13.3 历史比较

如果存在相同条件下可比较的历史记录，显示：

**New Personal Best!**

**8 WPM faster than your previous best.**

**Your accuracy improved by 2.5%.**

不能在缺少历史数据时虚构进步幅度。

## 13.4 速度变化图

使用折线图展示练习过程中的速度变化。

支持：

- Speed over Time
- Error Timeline
- Accuracy Summary

对于较短的练习，可以省略不具代表性的详细曲线。

## 13.5 保存成绩与玩家昵称切换

系统默认维护一个当前活跃的本地玩家昵称（`activePlayerName`，初始默认值为 `Player 1`）。

每次完成的有效练习**自动同时保存**到 `History` 和当前浏览器的本地 `Leaderboard`（归属在当前活跃玩家昵称下），单人日常练习无需每次手动点击保存或重复输入昵称。

为了支持家庭成员或多人共用同一台电脑独立计分：

- 在顶部导航栏、成绩结算页（Results）及排行榜页提供轻量的 **`Switch Player / Edit Name`** 控件。
- 用户在成绩结算页可以直接修改本次成绩关联的玩家昵称（并自动将该昵称设为下一次练习的默认活跃昵称）。
- 昵称只是一种本地展示与分组名称，不代表注册身份。

## 13.6 结果操作

主要按钮：

- Try Again
- Next Challenge / Next Passage
- Switch Player / Edit Name
- View Details
- Back to Play

`Try Again` 应当是默认主要操作。

---

# 14. Leaderboard — 本地排行榜

## 14.1 定位

Leaderboard 是当前浏览器本地的成绩排行榜。

不是全球排名，也不是联网排行榜。

用户不需要注册账户。

## 14.2 用户昵称

所有完成的练习默认以当前活跃昵称（`activePlayerName`，默认 `Player 1`）自动上榜。

用户可随时在练习前、成绩结算页或排行榜条目上切换/编辑玩家昵称，从而在同一浏览器下区分不同家庭成员或练习者的成绩。

昵称不是身份认证凭据。

## 14.3 排行分类

建议提供：

- Best Speed
- Highest Accuracy
- Best Game Score
- Personal Records

筛选条件包括：

- English / Chinese
- Game Mode
- Duration
- Difficulty
- Passage
- Player Name（全部玩家或指定本地昵称）
- Ranking Type

## 14.4 排名规则

速度排行榜按照有效 WPM 或 CPM 排序。

准确率排行榜应结合最低完成长度和有效练习时长，避免通过输入极少量字符获得没有意义的 100% 准确率排名。

游戏积分榜按照对应游戏模式的积分排序。

同分时可以优先比较：

1. Accuracy
2. Duration
3. Completion Time

具体比较规则需要根据模式明确定义。

## 14.5 本地成绩管理

提供：

- View Result
- Delete Entry
- Clear Leaderboard
- Export Data
- Import Data

删除成绩应要求确认。

普通练习历史和主动保存的排行榜成绩需要有不同的数据标识。

---

# 15. Progress — 个人进步分析

## 15.1 Overview

展示当前用户设备上的练习摘要：

- Total Practice Time
- Completed Sessions
- Average Speed
- Best Speed
- Average Accuracy
- Current Streak

英文与中文分别统计速度。

## 15.2 History

按照日期倒序展示练习记录。

用户可以按照以下条件筛选：

- Date Range
- Language
- Mode
- Passage
- Result

单击历史成绩可查看详情。

## 15.3 Progress Charts

展示：

**Speed Trend**

最近一段时间的速度变化。

**Accuracy Trend**

准确率变化

**Practice Activity**

每日或每周练习次数和时间。

**Consistency Trend**

打字稳定性变化。

长期趋势应采用有代表性的有效练习记录，不应把几秒钟的不完整输入与正常练习混为一谈。

## 15.4 Calendar Heatmap

使用日历热力图展示练习活动。

颜色深度对应当天有效练习时间或练习量。

用户可以查看：

- This Week
- This Month
- This Year

## 15.5 个人最佳纪录

记录不同语言和模式下的个人最好成绩。

例如：

- Best English WPM
- Best Chinese CPM
- Best Accuracy
- Longest Perfect Run
- Highest Combo
- Fastest Passage Completion

---

# 16. Engagement — 用户长期激励系统

## 16.1 Daily Goal

用户设置每天的训练目标。

推荐默认：

**5 Minutes per Day**

可选：

- 5 Minutes
- 10 Minutes
- 15 Minutes
- 30 Minutes
- Custom Goal

完成后显示：

**Daily Goal Completed!**

目标按照有效练习时长累计，不按照页面停留时间累计。

## 16.2 Practice Streak

连续达到每日目标的日期形成 Streak。

例如：

**7-Day Streak**

Streak 基于浏览器本地日历日期计算。

应防止同一天重复完成导致多次增加 Streak。

若用户某天未完成，则按既定规则中断。

不需要设置复杂的惩罚机制。

## 16.3 Achievements

设计长期成就体系。

建议成就类别：

### Speed

- Speed Starter
- Speed Star
- Lightning Fingers

### Accuracy

- Sharp Eye
- Clean Run
- Perfect Typist

### Consistency

- Steady Hands
- Rhythm Master

### Practice

- First Steps
- Habit Hero
- Practice Veteran

### Games

- Ghost Buster
- Chase Champion
- Combo Master

### Library

- Bookworm
- Knowledge Explorer
- Reading Marathon

每个成就需要：

- Achievement ID
- Title
- Description
- Unlock Condition
- Unlocked At
- Icon

成就条件必须明确，并且能够从真实练习数据计算出来。

## 16.4 Personal Best Notification

当用户刷新有效个人纪录时，给予清晰的反馈。

可以显示：

**New Record!**

配合简短动画或轻量音效。

不应每次练习结束都展示虚假的庆祝信息。

## 16.5 Recommended Next Practice

根据历史数据生成下一次训练建议。

不使用 AI 服务。

通过简单的本地规则实现。

例如：

- 准确率偏低：推荐 Perfect Run。
- 速度较稳定：推荐 Target Speed。
- 长时间未练中文：推荐 Chinese Classic。
- 连续多次未打破纪录：推荐较短的 Classic Time (30s) 或 Combo Rush。
- 某篇文章尚未完成：推荐 Continue Reading。

推荐逻辑必须简单、可解释，并允许用户忽略。

## 16.6 Positive Reinforcement

系统应奖励真实进步，包括：

- 提高准确率。
- 提高速度。
- 完成连续训练目标。
- 完成较长文章。
- 成功超越 Ghost。
- 完成以前未完成的挑战。

避免依赖无意义的金币、付费道具、抽奖或强制签到机制。

---

# 17. Settings — 个性化设置

## 17.1 General

- Default Language
- Default Game Mode
- Remember Last Settings
- Show Tips

## 17.2 Typing

- Error Policy
- Case Sensitive
- Include Punctuation
- Chinese Punctuation Mode
- Auto Focus
- Restart Shortcut（默认 `Tab` 或 `Tab + Enter`）
- Pause / Resume Shortcut（默认 `Esc`）
- Caret Style

默认设置需对中文输入法友好。

所有全局练习快捷键必须严格检测输入状态机：仅当处于**非 `Composing`** 状态时，`Tab`（或 `Tab + Enter`）触发快速重开（Restart Session），`Esc` 触发练习暂停/继续；当处于输入法 `Composing` 阶段时，按键事件完全交由浏览器与系统输入法处理（例如按 `Esc` 仅取消当前拼音/五笔候选词，绝不触发游戏暂停）。

## 17.3 Appearance

- Dark
- Light
- System
- Font Size
- Line Height
- Text Width
- Reduce Motion

## 17.4 Sound

- Sound Effects
- Volume
- Correct Input Sound
- Error Sound
- Achievement Sound

默认建议关闭逐键输入音效。

游戏音效不得影响正常打字节奏。

## 17.5 Data & Privacy

- Export All Data
- Import Data
- Clear Practice History
- Clear Leaderboard
- Delete Custom Library
- Reset Application Data

危险操作需要确认。

页面清楚说明：

**Your data is stored locally in this browser. Clearing browser data may permanently remove your progress.**

---

# 18. 本地数据存储设计

## 18.1 存储技术

使用：

**localStorage**

保存少量设置，例如主题、默认语言和部分用户偏好。

**IndexedDB**

保存：

- 自定义文章。
- 练习历史。
- 本地排行榜。
- 成就。
- 每日目标。
- 长文章进度。
- Ghost 回放数据。
- 速度时间序列。

## 18.2 主要数据实体

### Passage

```text
id
title
language
category
content
sourceType
source
author
difficulty
tags
characterCount
estimatedDuration
contentVersion
contentHash
createdAt
updatedAt
```

### PassageUserState

（保存在 IndexedDB 中，用于统一记录内置静态文章与自定义文章的本地收藏及最近练习状态）

```text
passageId
isFavourite
lastPractisedAt
practisedCount
updatedAt
```

### ReadingProgress

（保存在 IndexedDB 中，用于支撑 12.10 长文章分段与 12.11 Continue Reading）

```text
id
passageId
passageHash
totalSegments
completedSegmentIndices
currentSegmentIndex
segments
lastPractisedAt
updatedAt
```

### PracticeSession

```text
id
playerName
passageId
completedPassageIds
passageVersion
language
gameMode
practiceType
difficulty
errorPolicy
duration
correctCharacters
evaluatedAttempts
errorCount
correctionCount
accuracy
rawSpeed
wpm
cpm
bestSpeed
consistency
speedTimeline
errorTimeline
completed
startedAt
finishedAt
scoringVersion
```

### GameResult

```text
id
sessionId
gameMode
difficulty
outcome
gameScore
bestCombo
gameDuration
gameMetadata
```

### LeaderboardEntry

```text
id
sessionId
playerName
language
gameMode
practiceType
duration
difficulty
errorPolicy
passageId
rankingCategory
score
accuracy
savedAt
```

### Achievement

```text
id
achievementId
unlockedAt
progress
```

### DailyProgress

```text
date
practiceSeconds
completedSessions
goalSeconds
goalCompleted
streakCount
quests
```

其中 `quests` 为 `DailyQuestItem[]` 数组，每项结构为：

```text
id
title
type
language
targetValue
currentValue
completed
completedAt
```

### GhostReplay

```text
id
sessionId
passageId
passageHash
language
errorPolicy
duration
progressSamples
createdAt
```

### UserSettings

```text
activePlayerName
knownPlayerNames
theme
defaultLanguage
defaultMode
textSize
lineHeight
textWidth
caretStyle
errorPolicy
punctuationSettings
restartShortcut
soundEnabled
soundVolume
reducedMotion
dailyGoal
```

## 18.3 数据一致性

一个完成的 PracticeSession 可以关联一个 GameResult。

LeaderboardEntry 引用已存在的有效练习或游戏成绩。

同一个成绩可以参与个人纪录计算，但不应因为重复点击保存而产生无意义的重复排行榜条目。

## 18.4 数据导出与恢复

支持 JSON 数据导出。

推荐导出内容：

- Settings
- My Library
- Passage User States (Favourites)
- Reading Progress
- History
- Leaderboard
- Achievements
- Daily Progress & Quests
- Ghost Replays

导入时验证：

- 数据结构版本。
- 必需字段。
- 类型。
- 内容长度。
- 重复 ID。
- 可用存储空间。

导入模式可以提供：

- Merge Data
- Replace Local Data

Replace 操作需要明确确认。

本地数据可能受到浏览器清理、隐私模式与存储容量限制影响，因此数据导出是必要功能。

---

# 19. 前端技术架构

## 19.1 推荐技术栈

| Layer | Technology |
|---|---|
| Language | TypeScript |
| UI Framework | React |
| Build Tool | Vite |
| CSS | Tailwind CSS |
| UI Components | shadcn/ui |
| Routing | React Router |
| State | React Hooks / Zustand |
| Animation | CSS / Motion |
| Local Database | IndexedDB |
| Preferences | localStorage |
| Unit Testing | Vitest |
| E2E Testing | Playwright |
| Hosting | Cloudflare Pages |

第三方库仅在确实需要时引入。

不因为某个组件库或状态管理工具流行，就让产品引入不必要的复杂性。

## 19.2 模块分层

```text
Type Orbit
│
├── Presentation Layer
│   ├── Navigation
│   ├── Pages
│   ├── Components
│   └── Visual Feedback
│
├── Application Layer
│   ├── Practice Controller
│   ├── Game Controller
│   ├── Library Manager
│   ├── Leaderboard Manager
│   └── Progress Manager
│
├── Core Engine
│   ├── Input Adapter
│   ├── Typing Engine
│   ├── Text Matcher
│   ├── Timer
│   ├── Scoring Engine
│   └── Game Rules
│
├── Content Layer
│   ├── Built-in Passages
│   ├── Import Parsers
│   ├── Text Normalisation
│   └── Passage Segmentation
│
└── Persistence Layer
    ├── IndexedDB
    ├── localStorage
    └── JSON Import / Export
```

## 19.3 关键架构要求

Typing Engine 不直接依赖 React 组件。

Game Engine 不直接读取原始键盘事件。

UI 不直接操作 IndexedDB 数据表。

各模块通过类型明确的接口交互。

游戏规则与计分算法尽量设计为纯 TypeScript 函数，方便单元测试。

## 19.4 输入状态机

建议包含：

```text
Idle
Ready
Composing
Typing
Paused
Completed
Abandoned
```

其中 Composing 可作为 Typing 内的输入子状态实现，不能在每次候选词组合时重置练习进度。

状态转换应明确且可测试。

## 19.5 打字事件接口

可以设计统一的应用事件：

```text
SESSION_STARTED
COMPOSITION_STARTED
TEXT_COMMITTED
CHARACTER_CORRECT
CHARACTER_INCORRECT
CHARACTER_CORRECTED
PROGRESS_UPDATED
COMBO_CHANGED
SESSION_PAUSED
SESSION_RESUMED
SESSION_COMPLETED
SESSION_ABANDONED
```

Race、Challenge 和 Chase 分别订阅需要的事件。

真实计分应由核心状态计算，不应完全依赖可能遗漏的动画事件。

## 19.6 游戏动画

普通动画使用 CSS Transitions 或 Motion。

赛车和追逐模式可以使用 `requestAnimationFrame`。

动画更新不能导致整段文章每帧重新渲染。

需要遵守 `prefers-reduced-motion`。

---

# 20. 项目目录结构

```text
type-orbit/
├── public/
│   ├── icons/
│   ├── sounds/
│   └── manifest.webmanifest
│
├── src/
│   ├── app/
│   ├── pages/
│   ├── components/
│   │   ├── layout/
│   │   ├── typing/
│   │   ├── game/
│   │   ├── charts/
│   │   └── ui/
│   │
│   ├── engine/
│   │   ├── input/
│   │   ├── typing/
│   │   ├── scoring/
│   │   ├── timing/
│   │   └── games/
│   │
│   ├── features/
│   │   ├── classic/
│   │   ├── race/
│   │   ├── challenge/
│   │   ├── chase/
│   │   ├── library/
│   │   ├── leaderboard/
│   │   ├── progress/
│   │   ├── achievements/
│   │   └── settings/
│   │
│   ├── content/
│   │   ├── english/
│   │   ├── chinese/
│   │   └── metadata/
│   │
│   ├── storage/
│   ├── hooks/
│   ├── types/
│   ├── utils/
│   └── styles/
│
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
│
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

# 21. Cloudflare 部署

## 21.1 托管方式

使用 Cloudflare Pages 托管静态前端资源。

应用构建后输出静态 HTML、CSS、JavaScript 和内容资源。

不部署应用后端。

不启用 Workers、D1、KV 或 R2 作为功能依赖。

## 21.2 构建配置

推荐：

**Build Command**

`npm run build`

**Output Directory**

`dist`

## 21.3 静态资源

内置文章使用版本化的静态内容资源。

可按语言和类别拆分加载，避免首页加载整个文章库。

## 21.4 离线支持

建议作为完整产品能力支持 PWA。

安装或缓存后，用户可以在离线状态下使用已经缓存的核心功能和内容。

用户保存的本地文章也可以离线练习。

需要明确区分首次访问、首次下载内容和离线后可用的资源范围。

---

# 22. 性能与质量要求

## 22.1 输入响应

正常打字时不能出现明显字符延迟。

中文输入法候选窗口应保持稳定。

高速英文输入和中文连续提交时，不能丢失字符。

输入引擎性能优先于非必要动画。

## 22.2 数据可靠性

练习完成后应可靠写入本地存储。

数据库写入失败时，需要显示提示，不能错误地宣称保存成功。

应用应能处理存储空间不足、浏览器限制存储及数据库升级失败等情况。

## 22.3 浏览器兼容

重点测试当前主流桌面浏览器：

- Chrome
- Edge
- Firefox
- Safari

同时测试支持物理键盘的平板浏览器。

## 22.4 可访问性

要求：

- 键盘可操作。
- 可识别的焦点状态。
- 合理的颜色对比度。
- 不单纯依赖颜色区分正确与错误。
- 支持减少动态效果。
- UI 控件具有明确的可访问名称。
- 不干扰系统输入法和辅助输入设备。

---

# 23. 核心异常场景

## 23.1 中文输入法连续提交

一次提交多个汉字，必须正确计算每个字符。

## 23.2 输入法候选确认

Space、Enter 和数字键在输入法组合期间不能误触发游戏快捷操作。

## 23.3 错误后删除

用户修正错误后当前文本可以恢复正确状态，但历史错误统计仍然保留。

## 23.4 浏览器窗口失焦

练习需要按照对应模式统一处理暂停与计时。

## 23.5 导入空文本

显示：

**No valid text found. Please choose another file or paste some text.**

## 23.6 不支持的文件

显示：

**This file format is not supported.**

## 23.7 文件太大

拒绝超过当前产品配置限制的文件，并给出明确提示。

内容提取不能长时间阻塞主要界面。

## 23.8 数据丢失风险

用户重置数据前必须明确确认。

## 23.9 没有历史 Ghost

自动提供 Target Speed 对手，不显示失效按钮。

## 23.10 用户重复提交成绩

不应因重复点击产生多条相同成绩记录。

## 23.11 不完整练习

不进入正式速度排行榜。

可以按需要保留为可恢复的练习草稿。

## 23.12 内容与语言不匹配

用户选择中文练习但上传英文内容时，系统可以提示其重新选择语言。

不能因为文本中出现少量英文、数字或标点就拒绝中文文章。

---

# 24. 核心验收标准（Acceptance Criteria）

## 24.1 中文与英文输入

- 英文输入能够实时反馈正确和错误字符。
- 中文拼音输入能够正常提交与匹配。
- 中文五笔输入能够正常提交与匹配。
- 其他符合浏览器文本输入规范的中文输入法能够使用同一逻辑。
- 不存在要求用户选择输入法的界面。
- 组合阶段不会产生虚假的英文字符错误。
- 一次提交多个汉字能够正确更新进度。
- 正确提交同一篇中文文章时，文本匹配结果与具体输入法无关。

## 24.2 速度与准确率

- 英文显示 WPM。
- 中文显示 CPM。
- 中英文成绩分开统计。
- 纠正错误不会清除历史错误记录。
- 练习暂停与恢复不会错误增加计时。
- 短时间高频输入不会丢失字符或重复计算。

## 24.3 游戏模式

- Classic 支持文章练习和定时练习。
- Race 支持个人 Ghost 与 Target Speed
- Challenge 支持多种独立的挑战规则。
- Chase 支持完整的追逐、胜利和失败流程。
- 所有模式使用统一的打字输入和基础计分引擎。

## 24.4 内容库

- 用户能够浏览精选中英文文章。
- 用户能够搜索和筛选文章。
- 用户能够粘贴自定义内容。
- 用户能够上传支持的文本文件。
- 用户能够预览和编辑提取内容。
- 用户能够保存自定义文章。
- 用户能够继续练习长文章的剩余部分。

## 24.5 本地数据

- 完成的练习能够以当前活跃昵称自动保存到 History 与 Leaderboard。
- 用户能够随时切换或编辑关联的玩家昵称以支持多人共用本机排行。
- 个人纪录能够自动计算。
- 数据在正常关闭并重新打开浏览器后仍可访问。
- 用户能够导出与导入数据。
- 删除操作具有明确确认机制。

## 24.6 用户激励

- Daily Goal 能够正确累计有效练习时间。
- Streak 能够根据日期更新。
- Achievements 能够根据真实条件解锁。
- Personal Best 能够根据有效历史成绩识别。
- Progress 能够展示中英文独立趋势。

## 24.7 部署与隐私

- 完整应用能够构建为纯静态网站。
- Cloudflare Pages 可以直接托管。
- 不需要后端 API。
- 不需要用户账户。
- 不需要 AI 服务。
- 自定义内容及个人练习记录默认不上传到远程服务器。
- 已缓存的练习功能能够按照离线支持规则运行。

---

# 25. 最终产品体验

用户第一次访问 Type Orbit，应看到一个简洁的英文界面。

他可以直接选择 English 或 Chinese，然后进入 Classic、Race、Challenge 或 Chase 中任意一种模式。

用户可以从 Library 中选择经过筛选的实用文章，也可以上传自己的内容。

练习开始后，用户直接通过物理键盘输入文字。

英文输入按字符实时匹配。

中文输入通过系统输入法完成，最终提交的汉字再进行匹配。

用户无须关心自己使用的是拼音还是五笔，系统也不需要知道。

练习期间，文字颜色、输入进度和速度实时变化。

游戏模式会将正确输入转换成赛车进度、挑战分数或追逐行动。

完成练习后，系统展示准确的速度、错误、时间和历史比较。

成绩自动保留在本地 History，并以当前活跃玩家昵称自动计入本地 Leaderboard（支持随时切换昵称以区分家庭成员或多人成绩）。

随着持续练习，用户可以查看进步趋势、完成每日目标、获得成就，并挑战过去的自己。

所有这些功能均在浏览器内完成。

## 最终产品定位

**Type Orbit is a private, bilingual typing practice and gaming app that helps users improve their speed, accuracy and consistency through meaningful content, engaging challenges and personal progress tracking.**

**Find your rhythm. Beat your best.**

---

**End of PRD — Type Orbit v1.0**
