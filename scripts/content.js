// 栏目关联的档案页、英文标题、中文标题与说明。
const entries = {
  about: [1, 'About & CV'],
  experience: [1, 'Experience', '实习经历'],
  works: [2, 'Portfolio', '个人作品集'],
  skills: [2, 'Skills', '技能标签'],
  photo: [2, 'Off Duty', '工作之外'],
  contact: [2, 'Contact', '联系方式'],
};

// story 为下方的案例页。更换示例正文和插图后，逐段将 draft 改为 false。
// 公司及部门按时间倒序。档案本和 About 汇总公司，实习页逐条列出部门和工作内容。
const internships = [
  {
    key: 'shopee',
    name: 'Shopee',
    role: 'AI',
    positions: [
      {
        team: 'Migoo',
        from: '2026.10',
        to: '至今',
        notes: ['负责 AIGC 商品买点功能建设、Browser Use 和验证码自动解码。'],
        story: {
          draft: true,
          tab: 'Migoo',
          title: '把商品参数写成购买理由',
          paragraphs: [
            ['从一个保温杯说起', '一只杯子有容量、重量和杯身尺寸，买家却可能只想知道，通勤时能不能放进背包侧袋。我先把买家常问的问题和能回答它们的参数配对。'],
            ['让每句话有据可查', '我把商家填写的规格和页面上的描述放在一起，给每句候选文案标出来源。如果只知道杯底直径，文案就写明尺寸，由买家判断能否放下。'],
            ['把例外留给人判断', '同一个商品页可能有几款不同大小的杯子。我用 Browser Use 逐个查看规格切换后的页面，把容量和尺寸对不上的例子单独列出来，交给商家核对。'],
          ],
          figure: 'bottle',
          caption: '商品规格标注',
          memo: '杯底直径能确认，背包侧袋的宽度未知。文案应该写到哪一步？',
        },
      },
      {
        team: 'AI Chatbot',
        from: '2026.08',
        to: '2026.10',
        notes: ['负责 Bypass 流量策略和 Proactive 主动触达。'],
        story: {
          draft: true,
          tab: 'Chatbot',
          title: '客服应该在什么时候开口？',
          paragraphs: [
            ['同一个问题，两种处境', '买家第一次查看物流和多次回来查看同一笔订单，都可能问“到哪了”。我把这两条访问路径画在一起，比较主动弹出消息在哪一步才有用。'],
            ['先决定谁来接待', '我把 Bypass 分流的判断放在触达之前。已经有人工客服跟进的订单，保留原来的会话入口。对还在自助查询的买家，再判断有没有新的物流信息可以提供。'],
            ['比较三种提示方式', '我把主动提示、只显示入口和保持安静三种原型放进同一段任务里，记录用户何时点开、关闭或重复提问，再回看哪些提醒打断了原本顺畅的操作。'],
          ],
          figure: 'chat',
          caption: '会话分流草图',
          memo: '如果消息里没有新的信息，保留一个随时能找到的入口就够了吗？',
        },
      },
    ],
  },
  {
    key: 'meituan',
    name: '美团',
    role: 'AI',
    positions: [
      {
        team: '核心本地商业（CLC）',
        from: '2026.03',
        to: '2026.08',
        notes: ['参与搭建绩效方案风险识别工作流和知识库，将智能体出错的案例整理为评测用例。'],
        story: {
          draft: true,
          tab: '美团',
          title: '把一处误判变成一道评测题',
          paragraphs: [
            ['找到分歧', '一份绩效方案写着“达到目标即可计入”，附表却用了严格大于号。恰好完成目标的人算不算达标？我从这类边界问题入手，梳理审核时需要一起看的条款。'],
            ['把判断拆开', '我将方案正文、附表和适用规则分别标注，让工作流先定位原文，再从知识库核对条件。遇到规则版本不明的情况，先列出待确认的问题，交给审核人判断。'],
            ['留下能复查的样本', '我把同一条规则改写成低于、等于和高于目标的三组用例，保留原文与预期判断。每次调整提示词后，用这组样本复查智能体有没有漏掉等号。'],
          ],
          figure: 'audit',
          caption: '边界条件校对',
          memo: '把“超过”改成“达到”，只有等于目标的那一行会改变。',
        },
      },
    ],
  },
  {
    key: 'hikvision',
    name: 'Hikvision',
    role: 'AIoT',
    positions: [
      {
        team: '国际业务中心',
        from: '2026.01',
        to: '2026.03',
        notes: ['梳理文字检索、图片检索和搜索结果收藏的操作流程，参与优化智能硬件的交互体验。'],
        story: {
          draft: true,
          tab: 'Hikvision',
          title: '让检索结果在下次还能找到',
          paragraphs: [
            ['从第二次查找开始', '用户第一次检索时记得画面，第二次却可能只记得“上次收藏过”。我把文字搜索、以图检索和收藏串成一条完整任务，跟着用户从头走到再次打开结果。'],
            ['保留上一次的线索', '我做了两版原型。一版在切换检索方式时清空条件，另一版把时间范围和已选条件留在画面上。对照两版操作，观察用户在哪一步不得不重新输入。'],
            ['确认收藏是否完成', '我在结果缩略图上保留收藏标记，并在操作后提供查看入口。复查时从空白首页重新开始，观察用户能否靠缩略图和时间信息找到同一张画面。'],
          ],
          figure: 'search',
          caption: '检索与收藏原型',
          memo: '收藏动作只占一次点击。下次能否认出这个画面，才是这条路径的终点。',
        },
      },
    ],
  },
];

// 账号与示意码集中维护。示意码仅包含样票说明。
const channels = [
  {
    name: '联系方式',
    tag: 'CONTACT',
    qr: '05-微信示意',
    account: '微信',
    email: 'hello@example.com',
    phone: '+86 1XX XXXX XXXX',
    sample: true,
  },
  { name: '小红书', tag: 'REDNOTE', qr: '06-小红书示意', account: '小红书号待补充', sample: true },
  {
    name: 'GitHub',
    tag: 'GITHUB',
    qr: '04-GitHub',
    account: '@everglowwwww',
    url: 'https://github.com/everglowwwww',
  },
];

// 作品索引、下拉菜单、项目卡和章节共用这一组资料。
const showcaseLink = url => ['产品介绍页', url, 'showcase'];
const workGroups = [
  {
    key: 'product',
    title: '产品与交互',
    en: 'Product & Interaction',
    items: [
      {
        slug: 'collector',
        device: 'laptop',
        name: 'Design Collector',
        category: '交互收藏工具',
        en: 'Design Tool',
        subtitle: '边看边试，收藏网页交互',
        cover: 'collector/1',
        note: '一个可以边看边试的网页交互素材库。把动效和代码一起收藏，下次接着用。',
        films: [
          { title: '产品宣传片', duration: '00:12', file: 'collector/motion-reel.mp4', inline: true, sound: true },
          { title: '操作实录', duration: '00:42', file: 'collector/walkthrough.mp4', captions: 'collector/walkthrough.zh.vtt', showCaptions: true },
        ],
        links: [
          showcaseLink('https://everglowwwww.github.io/Design-Collector/showcase/'),
          ['在线体验', 'https://everglowwwww.github.io/Design-Collector/'],
          ['GitHub', 'https://github.com/everglowwwww/Design-Collector'],
        ],
        chapters: [
          { title: '作品封面', file: 'collector/1', width: 1920, height: 1200 },
          { title: '素材收藏', file: 'collector/2', width: 1920, height: 1200 },
          { title: '交互预览', file: 'collector/3', width: 1920, height: 1200 },
          { title: '代码复用', file: 'collector/4', width: 1920, height: 1200 },
          { title: '应用示例', file: 'collector/5', width: 1920, height: 1200 },
        ],
      },
      {
        slug: 'photo2model',
        device: 'p2m-viewer',
        name: 'Photo2Model',
        category: 'AI 模型涂装工作台',
        en: 'AI Model Painting',
        subtitle: '把照片做成模型照',
        cover: 'photo2model/model/1',
        note: '把照片里的车、人物或建筑做成模型照。没有喷笔和喷漆台，也能用 AI 试试素组、底漆、上色和旧化。',
        links: [
          showcaseLink('https://everglowwwww.github.io/Photo2model/showcase/'),
          ['在线体验', 'https://everglowwwww.github.io/Photo2model/'],
          ['GitHub', 'https://github.com/everglowwwww/Photo2model'],
        ],
        films: [
          { title: '用照片玩模型', duration: '00:16', file: 'photo2model/model/film.mp4', inline: true, sound: true },
          { title: '完整演示', duration: '00:42', file: 'photo2model/walkthrough.mp4' },
        ],
        chapters: [
          { title: '用照片玩模型', file: 'photo2model/model/1', width: 1920, height: 1200 },
          { title: '从你的照片开始', file: 'photo2model/model/2', width: 1920, height: 1200 },
          { title: '从木轮到素组', file: 'photo2model/model/3', width: 1920, height: 1200 },
          { title: '四种涂装', file: 'photo2model/model/4', width: 1920, height: 1200 },
          { title: '上色与旧化', file: 'photo2model/model/5', width: 1920, height: 1200 },
          { title: '四种场景', file: 'photo2model/model/6', width: 1920, height: 1200 },
          { title: '模型照', file: 'photo2model/model/7', width: 1920, height: 1200 },
        ],
      },
      {
        slug: 'pulse',
        device: 'pulse',
        name: 'PulseRadar',
        category: '自选股自动盯盘',
        en: 'Watchlist Monitor',
        subtitle: '工作时，帮你盯着自选股',
        cover: 'pulse/watch/1',
        note: '一款自选股自动盯盘工具。以前工作时，我总要切回行情窗口看一眼。现在设好提醒条件，PulseRadar 就会定时检查自选股。收到提醒时，哪只股票、哪个指标越了线，一眼就能看清。',
        links: [
          showcaseLink('https://everglowwwww.github.io/Pulse-Radar/showcase/'),
          ['在线体验', 'https://everglowwwww.github.io/Pulse-Radar/'],
          ['GitHub', 'https://github.com/everglowwwww/Pulse-Radar'],
        ],
        films: [
          { title: '看一眼', duration: '00:18', file: 'pulse/watch/film.mp4', inline: true, sound: true },
          { title: '完整演示', duration: '00:42', file: 'pulse/walkthrough.mp4', captions: 'pulse/walkthrough.zh.vtt', showCaptions: true },
        ],
        chapters: [
          { title: '自动盯盘', file: 'pulse/watch/1', width: 1920, height: 1200 },
          { title: '设定提醒', file: 'pulse/watch/2', width: 1920, height: 1200 },
          { title: '专心画图', file: 'pulse/watch/3', width: 1920, height: 1200 },
          { title: '量比越线', file: 'pulse/watch/4', width: 1920, height: 1200 },
          { title: '收到提醒', file: 'pulse/watch/5', width: 1920, height: 1200 },
          { title: '继续工作', file: 'pulse/watch/6', width: 1920, height: 1200 },
        ],
      },
      {
        slug: 'chill-fm',
        device: 'broadcast',
        name: 'Chill FM',
        category: '四频道音乐电台',
        en: 'Four-Channel Radio',
        subtitle: '可以翻唱片的电台',
        cover: 'chill-fm/01-radio',
        note: '一台可以翻唱片的四频道网络电台。转动指针，从爵士嘻哈调到 City Pop。听到喜欢的歌，翻开唱片读手记，再从音乐人档案里找到下一首。',
        links: [
          showcaseLink('https://everglowwwww.github.io/AI-FM/showcase/'),
          ['在线体验', 'https://everglowwwww.github.io/AI-FM/'],
          ['GitHub', 'https://github.com/everglowwwww/AI-FM'],
        ],
        films: [
          { title: '调频，翻唱片', duration: '00:20', file: 'chill-fm/film.mp4', inline: true, sound: true },
          { title: '操作实录', duration: '00:43', file: 'chill-fm/demo.mp4', captions: 'chill-fm/demo.zh.vtt', showCaptions: true },
        ],
        chapters: [
          { title: 'Chill FM', file: 'chill-fm/01-radio', width: 1920, height: 1200 },
          { title: 'Feather', file: 'chill-fm/02-feather', width: 1920, height: 1200 },
          { title: '调频换台', file: 'chill-fm/03-tuning', width: 1920, height: 1200 },
          { title: '山下达郎', file: 'chill-fm/04-city-pop', width: 1920, height: 1200 },
          { title: '3D 唱片馆', file: 'chill-fm/05-record-stack', width: 1920, height: 1200 },
          { title: '唱片手记', file: 'chill-fm/06-liner-notes', width: 1920, height: 1200 },
          { title: '四个频道', file: 'chill-fm/07-frequencies', width: 1920, height: 1200 },
        ],
      },
      {
        slug: 'exhibit',
        device: 'lightbox',
        name: '生成式混合现实展陈',
        category: '生成式交互',
        en: 'Generative AI',
        cover: '01-展陈',
        note: '把展品放进不同的场景。戴上头显，观众可以选择风格，看到同一件器物在虚实之间变换。',
        chapters: [
          { title: '展品原貌', file: '01-展陈', width: 480, height: 641 },
          { title: '交互方案', file: '02-展陈', width: 2000, height: 1125 },
          { title: '虚实场景', file: '03-展陈', width: 2000, height: 1125 },
          { title: '风格迁移', file: '04-展陈', width: 2000, height: 1125 },
          { title: '展示流程', file: '05-展陈', width: 2000, height: 1125 },
        ],
      },
      {
        slug: 'archive',
        device: 'folio',
        name: '个人档案网站',
        category: '网页设计',
        en: 'Web Design',
        cover: '11-档案',
        note: '从打印一张小票开始，翻开牛皮纸档案本。照片、信封和磁带分别引向个人经历与作品。',
        chapters: [
          { title: '打印机开场', file: '10-档案', width: 1440, height: 900 },
          { title: '档案封面', file: '11-档案', width: 1440, height: 900 },
          { title: '个人履历', file: '12-档案', width: 1440, height: 900 },
          { title: '作品与技能', file: '13-档案', width: 1440, height: 900 },
        ],
      },
    ],
  },
  {
    key: 'architecture',
    title: '建筑设计',
    en: 'Architecture',
    items: [
      {
        slug: 'pingshan',
        device: 'monitor',
        name: '坪山博物馆',
        category: '建筑设计',
        en: 'Architecture',
        cover: '06-博物馆',
        note: '从街道走向展厅，经过连廊与庭院。沿着参观路线，观察木构、光线和室内外空间的关系。',
        chapters: [
          { title: '建筑外观', file: '06-博物馆', width: 1000, height: 635 },
          { title: '立面与剖面', file: '07-博物馆', width: 2000, height: 1235 },
          { title: '室内连廊', file: '08-博物馆', width: 1000, height: 750 },
          { title: '庭院光影', file: '09-博物馆', width: 1000, height: 750 },
        ],
      },
      {
        slug: 'arena',
        device: 'broadcast',
        name: '体育馆',
        category: '体育建筑',
        en: 'Sports Arena',
        cover: 'arena/1',
        note: '从看台望向赛场，灯带沿屋架排开。切换到入口立面和实体模型，再看屋顶如何跨过整片场地。',
        chapters: [
          { title: '场内看台', file: 'arena/1', width: 2000, height: 1125 },
          { title: '入口立面', file: 'arena/2', width: 2000, height: 1125 },
          { title: '屋盖与模型', file: 'arena/3', width: 2000, height: 1125 },
        ],
      },
      {
        slug: 'rise-fall',
        device: 'walnut',
        name: '浮沉',
        category: '建筑设计',
        en: 'Rise & Fall',
        cover: 'rise-fall/1',
        note: '雪地里，两座坡屋顶从树后露出来。沿台阶走近入口，剖透视图把屋架、楼梯和上下层空间展现在同一个画面里。',
        chapters: [
          { title: '雪中外观', file: 'rise-fall/1', width: 1000, height: 750 },
          { title: '入口近景', file: 'rise-fall/2', width: 1000, height: 635 },
          { title: '剖透视', file: 'rise-fall/3', width: 2000, height: 1217 },
        ],
      },
      {
        slug: 'tower',
        device: 'drawing-board',
        name: '高层建筑设计',
        category: '高层建筑',
        en: 'High-Rise',
        cover: 'tower/1',
        note: '从街角仰望塔楼，再将视线移到裙房。上部密集的竖向线条在基座处被斜撑打断，露出通透的入口。',
        chapters: [
          { title: '塔楼全景', file: 'tower/1', width: 1000, height: 1167 },
          { title: '裙房与街道', file: 'tower/2', width: 1000, height: 562 },
        ],
      },
      {
        slug: 'graduation',
        device: 'film-gate',
        name: '毕业设计',
        category: '建筑设计',
        en: 'Graduation Project',
        cover: 'graduation/1',
        note: '层层出挑的楼板在街道一侧形成深檐。图纸记录了建筑内外的高差，三张模型照片则展现了从骨架到外立面的过程。',
        chapters: [
          { title: '沿街外观', file: 'graduation/1', width: 2000, height: 1268 },
          { title: '转角视角', file: 'graduation/2', width: 2000, height: 1269 },
          { title: '剖透视', file: 'graduation/3', width: 3000, height: 1421 },
          { title: '平面图', file: 'graduation/4', width: 2000, height: 2798 },
          { title: '短边立面', file: 'graduation/5', width: 2000, height: 1019 },
          { title: '长边立面', file: 'graduation/6', width: 2000, height: 820 },
          { title: '底层框架', file: 'graduation/7', width: 2000, height: 1125 },
          { title: '主体结构', file: 'graduation/8', width: 2000, height: 1125 },
          { title: '完整模型', file: 'graduation/9', width: 2000, height: 1125 },
        ],
      },
      {
        slug: 'urban',
        device: 'drafting-table',
        name: '城市设计',
        category: '城市设计',
        en: 'Urban Design',
        cover: 'urban/1',
        note: '从街区模型里选出一座塔楼。把城市尺度的体量换成细密的杆件，逐层观察楼板、竖向框架和斜撑之间的关系。',
        chapters: [
          { title: '街区模型', file: 'urban/1', width: 1000, height: 680 },
          { title: '平面与剖面', file: 'urban/2', width: 2000, height: 1235 },
          { title: '塔楼骨架', file: 'urban/3', width: 1000, height: 1089 },
          { title: '节点细部', file: 'urban/4', width: 734, height: 599 },
        ],
      },
    ],
  },
];
const projects = workGroups.flatMap(group => group.items);

// 文件名与顺序分开，换次序时整行移动即可。
const photoRoll = [
  ['01', '海岸', '阿布扎比', '灰墙围住一池碧水，橙色的裙摆刚好走进光里。', 1920, 1302],
  ['02', '海岸', '船尾', '木甲板外，白色浪花追着船尾。', 1920, 1353],
  ['03', '海岸', '石滩', '越过岸边的礁石，能看见棕榈树下的人群。', 1920, 1351],
  ['04', '街角', '十二号', '花枝越过屋檐，垂在店门的雨篷上。', 1440, 1920],
  ['05', '街角', 'Rock & Ride', '红色的大字占满橱窗，行人只占了一小格。', 1080, 1920],
  ['06', '街角', '高窗', '光从高处落下来，照亮一排排窗格。', 1440, 1920],
  ['07', '钟楼', '晴空', '钟楼的尖顶把蓝天分成了两半。', 1079, 1213],
  ['08', '钟楼', '日影', '午后的光把檐口的每一层都勾了出来。', 1559, 1280],
  ['09', '钟楼', '夜站', '天色暗下去，车站的钟面亮了起来。', 1168, 1920],
  ['10', '湖畔', '残荷', '干枯的叶片留在水面上，蓝色从缝隙里透出来。', 1280, 1075],
  ['11', '湖畔', '倒影', '芦苇和远岸在平静的湖面上又长了一遍。', 1557, 1280],
  ['12', '湖畔', '停一会儿', '几个人散在岸边，隔着一段距离看水。', 1565, 1280],
];

const skillTracks = [
  ['交互设计', 'Interaction Design', '从一次搜索开始', '我会把输入文字、上传图片和收藏结果画在同一张流程图里。再把搜索无结果、图片上传失败的状态补上，看看用户在哪一步可以重新开始。', ['任务流程', '交互原型', '异常状态']],
  ['智能体开发', 'Agent Workflows', '让经验可以复用', '梳理绩效方案时，我把要检查的风险拆成一条条问题，再把对应的规则整理进知识库。这样每次检查，都可以回到规则原文核对判断。', ['工作流', '知识库', 'Skills']],
  ['评测与迭代', 'Evaluation', '保留答错的问题', '遇到智能体判断错误的案例，我会留下原始输入、期望答案和出错原因。调整流程后，再用同一批案例检查哪些问题还会出现。', ['评测用例', '问题归因', '回归验证']],
  ['生成式创作', 'Generative AI', '从一件展品到一幅画面', '制作混合现实展陈时，我先定下展品的位置和观看角度，再尝试不同的背景、光线和季节。把几张结果并排放在一起，最容易看出哪里缺少真实感。', ['AIGC', '场景构图', '混合现实']],
  ['数据分析', 'Data Analysis', '把问题放回数据里', '分析一次产品改动时，我会先确定要比较的人群和时间范围，用 SQL 取数，再用 Python 整理和对照结果。遇到异常波动，就回到具体样本查原因。', ['SQL', 'Python', '数据验证']],
];
