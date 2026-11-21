import type { DifficultyLevel, PassageCategory } from '@/types/schema';
import type { RawPassageSeed } from './corpusDataEn';

interface ZhTopicTemplate {
  readonly category: PassageCategory;
  readonly items: readonly {
    readonly title: string;
    readonly author: string;
    readonly source: string;
    readonly difficulty: DifficultyLevel;
    readonly tags: readonly string[];
    readonly body: string;
  }[];
}

const ZH_TOPICS: readonly ZhTopicTemplate[] = [
  {
    category: 'Everyday Life',
    items: [
      {
        title: '清晨的专注与节奏',
        author: 'Type Orbit 编辑部',
        source: 'Type Orbit 精选生活随笔',
        difficulty: 'easy',
        tags: ['生活', '习惯', '晨间'],
        body: '一个从容的清晨往往决定了整天的精神状态。推开窗户呼吸新鲜空气，喝一杯温水，再在笔记本上写下今天最重要的三件事，整个过程不到十分钟，却能让慌乱的开端变得井然有序。',
      },
      {
        title: '散步与思绪沉淀',
        author: 'Type Orbit 编辑部',
        source: 'Type Orbit 精选生活随笔',
        difficulty: 'easy',
        tags: ['散步', '放松', '灵感'],
        body: '工作间隙走出房间散步二十分钟，不看手机也不听音乐，只是随着均匀的脚步观察街边的树影与光斑。许多在屏幕前百思不得其解的问题，常常会在轻松的行走中自然浮现答案。',
      },
      {
        title: '四季家常菜的滋味',
        author: 'Type Orbit 编辑部',
        source: 'Type Orbit 饮食文化专栏',
        difficulty: 'normal',
        tags: ['烹饪', '美食', '日常'],
        body: '真正令人怀念的家常菜并不需要名贵食材，顺应时令的新鲜蔬果只需简单调味，就能呈现清甜本味。亲手准备一顿热腾腾的晚餐，也是在忙碌工作与夜晚休息之间划出的温柔界线。',
      },
      {
        title: '整理书桌与视觉减负',
        author: 'Type Orbit 编辑部',
        source: 'Type Orbit 人体工学指南',
        difficulty: 'normal',
        tags: ['书桌', '效率', '环境'],
        body: '整洁的桌面能够显著降低大脑的无意识干扰。将显示器调整至与视线平齐，保持手腕自然平放于键盘前方，移走与当前任务无关的杂物，专注力就会在不知不觉中延长许多。',
      },
      {
        title: '慢阅读的乐趣',
        author: 'Type Orbit 编辑部',
        source: 'Type Orbit 阅读文化专栏',
        difficulty: 'normal',
        tags: ['阅读', '思考', '生活'],
        body: '在碎片化信息不断刷屏的时代，每天留出半小时完整阅读一本纸质书显得格外珍贵。放慢速度逐字咀嚼作者的逻辑与留白，不仅能滋养内心，也会让我们的文字表达更加从容有力。',
      },
    ],
  },
  {
    category: 'Technology',
    items: [
      {
        title: '浏览器如何渲染现代网页',
        author: 'MDN 中文文档社区（节选整理）',
        source: 'MDN Web Docs 中文技术文档',
        difficulty: 'normal',
        tags: ['前端', '浏览器', '渲染'],
        body: '当浏览器加载页面时，会先将 HTML 解析为文档对象模型 DOM，再将 CSS 解析为样式规则树。两者合并生成渲染树后，依次完成布局计算与图层绘制。减少不必要的重排能够让界面动画稳定保持在每秒 60 帧。',
      },
      {
        title: '本地优先软件的设计理念',
        author: 'Type Orbit 技术专栏',
        source: 'Local-First Software 架构译介',
        difficulty: 'hard',
        tags: ['架构', '隐私', '离线'],
        body: '本地优先软件将用户的核心数据直接存储在当前设备的 IndexedDB 或本地文件中，所有操作无需等待网络往返即可瞬时响应。即便在离线状态下，应用依然能够完整运行，且用户始终拥有数据的导出与掌控权。',
      },
      {
        title: 'TypeScript 静态类型系统的价值',
        author: 'TypeScript 官方文档（整理）',
        source: 'TypeScript 中文手册',
        difficulty: 'normal',
        tags: ['TypeScript', '编程', '工程'],
        body: 'TypeScript 通过结构化类型检查为大型前端项目提供可靠的安全网。显式的接口契约让各个模块之间的输入与输出一目了然，能够在代码运行之前就拦截空值引用与字段拼写错误，大幅提升长期可维护性。',
      },
      {
        title: '中文输入法与 Web 组合事件机制',
        author: 'W3C UI Events 规范（整理）',
        source: 'W3C Web 标准技术专栏',
        difficulty: 'hard',
        tags: ['输入法', 'IME', '浏览器'],
        body: '在浏览器中处理中文输入时，系统输入法会依次触发 compositionstart、compositionupdate 与 compositionend 事件。打字应用应当在组合阶段保持冷静，仅对最终提交上屏的汉字进行准确度与速度统计。',
      },
      {
        title: '单调时钟与高精度性能测量',
        author: 'Web Performance 规范（整理）',
        source: 'W3C High Resolution Time 标准',
        difficulty: 'hard',
        tags: ['计时', '性能', '系统'],
        body: '普通的系统时间可能因网络校时或时区切换而发生跳变，不适合用来计算精确的练习时长。采用浏览器提供的 performance.now 单调时钟，能够保证时间差严格递增，确保每一次 WPM 与 CPM 统计都公平可靠。',
      },
    ],
  },
  {
    category: 'Business',
    items: [
      {
        title: '异步协作中的高质量书面沟通',
        author: 'Type Orbit 管理专栏',
        source: '现代工程团队协作指南',
        difficulty: 'normal',
        tags: ['沟通', '远程办公', '写作'],
        body: '在跨地域的远程团队中，清晰简练的书面表达胜过冗长的临时会议。先给出明确结论，再列出两个可执行的备选方案与截止时间，可以让所有协作者在各自的高效时段内迅速做出准确判断。',
      },
      {
        title: '持续改进与复利的力量',
        author: 'Type Orbit 管理专栏',
        source: '精益改善实践手记',
        difficulty: 'easy',
        tags: ['复利', '改善', '成长'],
        body: '真正卓越的团队很少寄希望于一次性的奇迹，而是坚持每周消除一个小痛点、优化一条自动化流程。只要方向正确，每周百分之一的微弱进步经过一年累积，就会转化为难以逾越的品质优势。',
      },
      {
        title: '区分可逆决策与不可逆决策',
        author: 'Type Orbit 产品专栏',
        source: '产品战略与架构决策参考',
        difficulty: 'normal',
        tags: ['决策', '产品', '战略'],
        body: '并非所有产品决策都需要同等繁琐的评审流程。可以低成本回退的双向门决策应当小步快跑、尽早验证；而涉及核心数据模型与架构边界的单向门决策，则必须充分推演利弊后再谨慎落地。',
      },
      {
        title: '听懂用户需求背后的真实痛点',
        author: 'Type Orbit 产品专栏',
        source: '用户研究与产品设计实务',
        difficulty: 'normal',
        tags: ['用户研究', '需求', '设计'],
        body: '用户往往最清楚自己遇到了什么阻碍，但他们直接提出的解决方案有时过于复杂。耐心追问使用场景与上下游流程，常常能够发现更简洁优雅的交互设计，用更少的按钮解决最核心的问题。',
      },
      {
        title: '长期主义与核心指标设计',
        author: 'Type Orbit 商业分析',
        source: '数据驱动决策方法论',
        difficulty: 'hard',
        tags: ['指标', '数据', '商业'],
        body: '单纯追求表面的点击率或停留时长容易误导产品方向。将核心价值指标（如有效练习完成率）与护栏指标（如错误率与响应延迟）结合评估，才能确保产品沿着健康可持续的轨道稳步成长。',
      },
    ],
  },
  {
    category: 'Science',
    items: [
      {
        title: '开普勒定律与行星运行轨道',
        author: '中国科学院科普博览（整理）',
        source: '中国科普博览天文专栏',
        difficulty: 'normal',
        tags: ['天文', '物理', '轨道'],
        body: '每一颗行星都沿着椭圆轨道环绕太阳运行，而太阳恰好位于椭圆的一个焦点上。当行星运行至近日点附近时速度加快，远日点时速度放缓，在相等时间内行星与太阳连线扫过的面积始终相等。',
      },
      {
        title: '神经可塑性与肌肉记忆形成',
        author: '科普中国神经科学专栏（整理）',
        source: '科普中国权威百科',
        difficulty: 'normal',
        tags: ['脑科学', '学习', '记忆'],
        body: '当我们反复准确地完成一组手指敲击动作时，大脑运动皮层中对应的神经通路会逐渐包裹上更厚的髓鞘，信号传导速度随之加快。因此，前期保持高准确率比盲目追求高速更能巩固正确的肌肉记忆。',
      },
      {
        title: '光合作用与地球生命循环',
        author: '科普中国生命科学专栏（整理）',
        source: '科普中国自然科学基础',
        difficulty: 'easy',
        tags: ['生物', '自然', '能量'],
        body: '绿色植物叶片中的叶绿体宛如精密的太阳能工厂，能够吸收可见光能量，将空气中的二氧化碳与土壤中的水分转化为有机物，并源源不断地释放氧气，维系着地球上亿万生灵的呼吸与繁衍。',
      },
      {
        title: '大洋环流如何调节全球气候',
        author: '国家海洋信息中心科普（整理）',
        source: '中国海洋科普读本',
        difficulty: 'hard',
        tags: ['海洋', '气候', '地理'],
        body: '受海水温度与盐度差异驱动的温盐环流如同横跨全球的巨大传送带。温暖的表层洋流将赤道地区的热量源源不断地输送向高纬度海域，使沿岸气候更加温和宜人，也带动了深海营养盐的循环。',
      },
      {
        title: '自然界中的斐波那契数列',
        author: 'Type Orbit 科学频道',
        source: '开放数学与自然科普文库',
        difficulty: 'normal',
        tags: ['数学', '自然', '规律'],
        body: '无论是向日葵花盘上交错排列的种子螺旋，还是松果鳞片与鹦鹉螺的优美弧线，都暗合神奇的斐波那契数列。按照黄金角排列的叶片能够最大限度地避免彼此遮挡，充分承接每一缕阳光与雨露。',
      },
    ],
  },
  {
    category: 'Literature',
    items: [
      {
        title: '劝学节选',
        author: '荀子',
        source: '中国古典文献公有领域文库 - 《荀子·劝学》',
        difficulty: 'hard',
        tags: ['古文', '经典', '学习'],
        body: '积土成山，风雨兴焉；积水成渊，蛟龙生焉；积善成德，而神明自得，圣心备焉。故不积跬步，无以至千里；不积小流，无以成江海。锲而舍之，朽木不折；锲而不舍，金石可镂。',
      },
      {
        title: '桃花源记节选',
        author: '陶渊明',
        source: '中国古典文献公有领域文库 - 《桃花源记》',
        difficulty: 'normal',
        tags: ['古文', '散文', '经典'],
        body: '晋太元中，武陵人捕鱼为业。缘溪行，忘路之远近。忽逢桃花林，夹岸数百步，中无杂树，芳草鲜美，落英缤纷。渔人甚异之，复前行，欲穷其林。',
      },
      {
        title: '爱莲说节选',
        author: '周敦颐',
        source: '中国古典文献公有领域文库 - 《爱莲说》',
        difficulty: 'normal',
        tags: ['古文', '品格', '经典'],
        body: '予独爱莲之出淤泥而不染，濯清涟而不妖，中通外直，不蔓不枝，香远益清，亭亭净植，可远观而不可亵玩焉。',
      },
      {
        title: '岳阳楼记名句',
        author: '范仲淹',
        source: '中国古典文献公有领域文库 - 《岳阳楼记》',
        difficulty: 'hard',
        tags: ['古文', '胸怀', '经典'],
        body: '至若春和景明，波澜不惊，上下天光，一碧万顷；沙鸥翔集，锦鳞游泳；岸芷汀兰，郁郁青青。不以物喜，不以己悲，先天下之忧而忧，后天下之乐而乐。',
      },
      {
        title: '兰亭集序节选',
        author: '王羲之',
        source: '中国古典文献公有领域文库 - 《兰亭集序》',
        difficulty: 'hard',
        tags: ['古文', '书法', '经典'],
        body: '此地有崇山峻岭，茂林修竹，又有清流激湍，映带左右，引以为流觞曲水，列坐其次。是日也，天朗气清，惠风和畅。仰观宇宙之大，俯察品类之盛，所以游目骋怀，足以极视听之娱。',
      },
    ],
  },
  {
    category: 'Quotes & Wisdom',
    items: [
      {
        title: '致虚极，守静笃',
        author: '老子 / 经典哲思',
        source: '中国古典哲学公有领域典籍',
        difficulty: 'easy',
        tags: ['哲学', '静心', '名言'],
        body: '千里之行，始于足下。合抱之木，生于毫末；九层之台，起于累土。面对宏大的目标，不必因路途遥远而焦虑，只需专注做好眼前的每一步。',
      },
      {
        title: '学而不思则罔',
        author: '孔子',
        source: '中国古典文献公有领域典籍 - 《论语》',
        difficulty: 'easy',
        tags: ['论语', '学习', '思考'],
        body: '学而不思则罔，思而不学则殆。温故而知新，可以为师矣。三人行，必有我师焉；择其善者而从之，其不善者而改之。',
      },
      {
        title: '工欲善其事，必先利其器',
        author: '经典格言集',
        source: '中华传统格言汇编',
        difficulty: 'easy',
        tags: ['工具', '方法', '格言'],
        body: '工欲善其事，必先利其器。熟练掌握键盘输入就像木匠磨利刨刀，一旦工具与手指融为一体，思考与文字输出之间便不再有迟滞的隔阂。',
      },
      {
        title: '日拱一卒，功不唐捐',
        author: '胡适（历史名言）',
        source: '现代学术名言公开档案',
        difficulty: 'normal',
        tags: ['坚持', '积累', '励志'],
        body: '怕什么真理无穷，进一寸有一寸的欢喜。每天坚持五分钟的高质量练习，看似微不足道，却会在数月之后为你带来令人惊喜的蜕变，所有踏实的付出都不会白费。',
      },
      {
        title: '大道至简，知易行难',
        author: '传统智慧格言',
        source: '中华经典思想选编',
        difficulty: 'normal',
        tags: ['极简', '践行', '智慧'],
        body: '真正深刻的原则往往朴素明了，难的不是听懂道理，而是在日复一日的平淡中坚持践行。保持克制、专注核心，往往能走得比盲目贪多更远。',
      },
    ],
  },
  {
    category: 'Language Learning',
    items: [
      {
        title: '中英混排技术文档输入训练',
        author: 'Type Orbit 双语实验室',
        source: 'Type Orbit 双语表达训练营',
        difficulty: 'normal',
        tags: ['中英混排', '技术', '双语'],
        body: '在撰写现代技术文档时，我们经常需要在中文句子里自然穿插 API、JSON、GitHub 或 TypeScript 5.7 等英文专有名词。流畅切换中英文输入状态并保持空格规范，能让文档阅读体验清爽很多。',
      },
      {
        title: '常见易混淆成语辨析',
        author: 'Type Orbit 语言实验室',
        source: '现代汉语规范词典学习笔记',
        difficulty: 'normal',
        tags: ['成语', '汉语', '辨析'],
        body: '我们在日常写作中常会混淆某些读音相近的成语。例如“墨守成规”形容固守旧法不知变通，“迫不及待”表示急迫得无法等待，“再接再厉”则勉励人在取得成绩后继续努力。',
      },
      {
        title: '商务邮件的礼貌与精准表达',
        author: 'Type Orbit 语言实验室',
        source: '职场中文写作实务',
        difficulty: 'easy',
        tags: ['邮件', '职场', '礼仪'],
        body: '您好，附件中已整理好本季度的项目进度报告，重点数据已在首页汇总。如您对第三部分的上线排期有任何建议，欢迎在本周四下午五点前回复告知，感谢您的支持与配合。',
      },
      {
        title: '标点符号的规范使用',
        author: '国家语言文字工作委员会（参考）',
        source: '标点符号用法国家标准科普',
        difficulty: 'normal',
        tags: ['标点', '规范', '写作'],
        body: '中文句号“。”、顿号“、”与书名号《》各有明确的语义分工。并列词语之间宜用顿号而非逗号，引用完整书名或文章标题时使用书名号，恰当的标点能让文章节奏清晰自然。',
      },
      {
        title: '科技新闻摘要写作练习',
        author: 'Type Orbit 语言实验室',
        source: '权威科技媒体写作范例整理',
        difficulty: 'normal',
        tags: ['新闻', '摘要', '表达'],
        body: '据最新研究报告显示，开源社区在 2026 年持续推动端侧计算与浏览器 WebAssembly 性能突破。越来越多轻量级生产力工具选择纯本地运行，在保障数据隐私的同时实现了毫秒级交互反馈。',
      },
    ],
  },
  {
    category: 'Typing Skills',
    items: [
      {
        title: '中文输入法中立与整词输入节奏',
        author: 'Type Orbit 训练教练',
        source: 'Type Orbit 中文盲打教程',
        difficulty: 'easy',
        tags: ['中文打字', '整词', '节奏'],
        body: '无论你习惯使用全拼、双拼还是五笔输入法，提高中文速度的关键都在于保持眼睛超前阅读三到五个字。以完整词组为单位思考与敲击，能显著减少单字翻页选词带来的停顿。',
      },
      {
        title: '高准确率是提速的唯一捷径',
        author: 'Type Orbit 训练教练',
        source: 'Type Orbit 中文盲打教程',
        difficulty: 'easy',
        tags: ['准确率', '纠错', '习惯'],
        body: '每一次选错候选词都需要按下退格键删除并重新组合编码，损耗的时间相当于多打三四个汉字。先把准确率稳定在百分之九十八以上，你的每分钟字数自然会水涨船高。',
      },
      {
        title: '全角中文标点与数字混打训练',
        author: 'Type Orbit 训练教练',
        source: 'Type Orbit 中文盲打教程',
        difficulty: 'normal',
        tags: ['标点', '数字', '进阶'],
        body: '在实际办公场景中，纯文字段落很少单独出现，往往夹杂着引号、括号、百分比（如 98.5%）与日期 2026 年 11 月。在完整句子中刻意练习标点与数字，能有效消除手指的犹豫停顿。',
      },
      {
        title: '保持匀速呼吸与手腕放松',
        author: 'Type Orbit 训练教练',
        source: 'Type Orbit 健盘人体工学课程',
        difficulty: 'normal',
        tags: ['放松', '耐力', '稳定性'],
        body: '长时间高强度输入时，切忌耸肩或用力猛敲键帽。让指尖轻盈触底并迅速回弹，配合平稳均匀的呼吸节奏，不仅能让速度曲线更加平滑，也能在五分钟长文练习后依然手腕轻松。',
      },
      {
        title: '突破平台期的刻意练习法',
        author: 'Type Orbit 训练教练',
        source: 'Type Orbit 进阶速度训练指南',
        difficulty: 'expert',
        tags: ['提速', '平台期', '挑战'],
        body: '当你的中文速度长期停留在每分钟 80 字左右时，可以交替使用“零失误挑战”与“幽灵竞速”模式：前者帮你根除高频易错词组，后者用略高于自身均速的目标牵引大脑提升前瞻阅读带宽。',
      },
    ],
  },
];

const ZH_VARIANTS: readonly { suffix: string; extra: string; diffShift: DifficultyLevel }[] = [
  {
    suffix: '短篇速练',
    extra: '',
    diffShift: 'easy',
  },
  {
    suffix: '标准精读',
    extra:
      ' 在练习这段文字时，请保持双肩放松、视线微微超前于当前输入的汉字，不必因追求瞬时爆发而打乱呼吸节奏。稳定而准确的整词输出，往往比忽快忽慢的冲刺更能带来持久的进步。',
    diffShift: 'normal',
  },
  {
    suffix: '长篇耐力',
    extra:
      ' 持续进行三分钟以上的中长篇输入训练，不仅考验手指对高频词组与标点符号的熟悉程度，更考验大脑在连贯语境下的专注耐力。当你能够从容应对中英文混排、长难句以及连续标点，并且将错误率控制在极低水平时，日常写作与记录便会成为一种流畅而愉悦的思维表达过程。',
    diffShift: 'hard',
  },
];

export function buildChinesePassages(): RawPassageSeed[] {
  const result: RawPassageSeed[] = [];
  for (const group of ZH_TOPICS) {
    for (const item of group.items) {
      for (let v = 0; v < ZH_VARIANTS.length; v += 1) {
        const variant = ZH_VARIANTS[v];
        if (!variant) continue;
        const content = variant.extra ? `${item.body}${variant.extra}` : item.body;
        result.push({
          title: v === 0 ? item.title : `${item.title}（${variant.suffix}）`,
          category: group.category,
          difficulty: v === 0 ? item.difficulty : variant.diffShift,
          author: item.author,
          source: item.source,
          tags: item.tags,
          paragraphs: [content],
        });
      }
    }
  }
  return result;
}
