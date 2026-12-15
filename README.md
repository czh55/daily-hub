# 志恒的家 · Daily Hub

个人生活记录的 3D 房子首页。默认上帝视角俯看整屋内外，光影停在下午蓝调时刻。沿一日动线走进房间，会同时看到生活本身和对应的分享内容。

每日 12:00 仍会抓取各子页面摘要，写入 `docs/feed.json` 与卡片目录，**不会覆盖** 3D 首页。

## 房子与内容

院子里有两栋：

- **主屋**：只放生活。卧室、卫生间、厨房、餐厅、客厅、阳台，加一间茶室（原书房，不挂栏目）。
- **工坊**：主屋西南的附楼，放所有刻意练习。从茶室南门走连廊过去，里面按工位一间间排开：硬功间、开口间、修养间。以后多一条能力线，就多盖一间。

<!-- sections:start -->
<!-- 本区块由 scripts/generate.py 依据 docs/data/sections.json 自动生成，请勿手改 -->

### 主屋 · 生活本身

| 房间 | 生活 | 对应分享 |
|------|------|----------|
| 卧室 | 一天的两端 | 摄影分享 / 图片画廊 |
| 卫生间 | 把一天洗干净再开始 | 生活场景 |
| 厨房 | 认真对待食物，也看看菜价 | 价格脉搏 |
| 餐厅 | 一个人吃，耳机里有别人 | 播客记录 / 才岁播客 |
| 客厅 | 声音和影像 | 音乐 / 歌词 / 视频总结墙 / 影视记录 |
| 阳台 | 蓝调时刻 | 摄影分享 / 图片画廊 / 旅行攻略 / 一百件事 |
| 茶室 | 午后发呆，不对外分享 | 生活场景 |
| 玄关 | 进出的门槛 | 生活场景 |

### 工坊 · 刻意练习

| 房间 | 生活 | 对应分享 |
|------|------|----------|
| 硬功间 | 题和工 | 算法题目 / 面试口述 / 技术学习 / 流水线章程 |
| 开口间 | 练嘴 | 英语四模块 / 语言学习 / 表达系统 / 说透 / 记忆宫殿 |
| 修养间 | 眼和笔记 | 笔记与知识 / 每周主题 / Substack 札记 / 审美训练 / 评鉴 |

### 子页面

| 名称 | 位置 | URL |
|------|------|-----|
| Daily Photos | 主屋 · 卧室 / 主屋 · 阳台 | https://chenzhiheng.cn/daily-photos/ |
| Image Show | 主屋 · 卧室 / 主屋 · 阳台 | https://chenzhiheng.cn/image_show/ |
| Audio Workshop | 主屋 · 餐厅 | https://chenzhiheng.cn/audio-workshop/ |
| My Podcast | 主屋 · 餐厅 | https://chenzhiheng.cn/my_podcast/ |
| Daily Lyric Learning | 主屋 · 客厅 | https://chenzhiheng.cn/daily-lyric-learning/ |
| Video Notes | 主屋 · 客厅 | https://chenzhiheng.cn/video-notes/ |
| Drama Analysis | 主屋 · 客厅 | https://chenzhiheng.cn/drama-analysis/ |
| Tour Map | 主屋 · 阳台 | https://chenzhiheng.cn/tour_map/ |
| Plan 100 | 主屋 · 阳台 | https://chenzhiheng.cn/plan_100/ |
| Daily Algo | 工坊 · 硬功间 | https://chenzhiheng.cn/daily-algo/ |
| Daily Meet Question | 工坊 · 硬功间 | https://chenzhiheng.cn/daily_meet_question/ |
| Daily Tech Learning | 工坊 · 硬功间 | https://chenzhiheng.cn/daily-tech-learning/ |
| My Pipeline | 工坊 · 硬功间 | https://chenzhiheng.cn/my_pipeline/pipelines/ |
| English System | 工坊 · 开口间 | https://chenzhiheng.cn/english-system/ |
| Language Paraphrase | 工坊 · 开口间 | https://chenzhiheng.cn/language_paraphrase/ |
| Express System | 工坊 · 开口间 | https://chenzhiheng.cn/express_system/ |
| Shuotou | 工坊 · 开口间 | https://chenzhiheng.cn/shuotou/ |
| Bear2Cursor | 工坊 · 修养间 | https://chenzhiheng.cn/bear2cursor/ |
| Weekly Topic | 工坊 · 修养间 | https://chenzhiheng.cn/weekly_topic/ |
| Substack Notes | 工坊 · 修养间 | https://chenzhiheng.cn/substack-notes/ |
| Daily Design | 工坊 · 修养间 | https://chenzhiheng.cn/daily-design/ |
| Anything Criticism | 工坊 · 修养间 | https://chenzhiheng.cn/anything-criticism/ |
| Price Pulse | 主屋 · 厨房 | https://chenzhiheng.cn/price-pulse/ |
| Memory Palace | 工坊 · 开口间 | https://memory-palace.apps.grok.bot/ |
<!-- sections:end -->

## 分类维度

三套轴彼此正交，互不覆盖：

| 轴 | 字段 | 回答的问题 |
|----|------|------------|
| 生活坐标 | 主屋的房间 | 落在一天的哪一段 |
| 能力坐标 | 工坊的工位 | 硬功 / 开口 / 修养（可扩展） |
| 内容生态 | `flow` × `media` | 相对本人是输入 / 输出 / 进出；载体是文字 / 声音 / 图片 / 视频 |

目录页按「主屋 / 工坊 → 房间」分组，可按「输入 · 输出 · 进出」筛选；房子侧栏条目下会显示对应标签。

## 栏目数据

所有栏目只在一个文件里定义：[`docs/data/sections.json`](docs/data/sections.json)。3D 首页、一日动线、卡片目录、`feed.json` 和本 README 的栏目表都从它派生。

| 字段 | 说明 |
|------|------|
| `zones` | 区域：`home` 主屋、`workshop` 工坊 |
| `rooms` | 房间；工坊房间要写 `kind`（`desk` / `shelf` / `reading`），决定摆什么家具 |
| `anchors` | 锚点 = 房间里一件可点的家具，id 形如 `craft.desk` |
| `sections` | 栏目；用 `anchors` 声明挂在哪件家具上，可以挂多个 |

现有锚点：

| 房间 | 锚点 |
|------|------|
| 卧室 | `bedroom.bed` `bedroom.frames` |
| 餐厅 | `dining.table` |
| 客厅 | `living.sofa` `living.player` `living.tv` |
| 阳台 | `balcony.map` `balcony.tripod` |
| 工坊 `desk` 工位 | `<房间>.desk` `<房间>.board` |
| 工坊 `shelf` 工位 | `<房间>.shelf` `<房间>.stand` |
| 工坊 `reading` 工位 | `<房间>.reading` `<房间>.wall` |

### 新增栏目

1. 在 `sections` 末尾加一条，`anchors` 指向已有锚点（比如 `["voice.stand"]`）。
2. 运行 `python3 scripts/generate.py`。
3. 提交。不用改任何 JS：热点、动线那一站、房间列表、目录、README 会自动带上它。

### 新增一条能力线（工坊多一间）

1. 在 `rooms` 加一个 `"zone": "workshop"` 的房间，`kind` 选一种已有陈设。
2. 在 `anchors` 加上这间的锚点（按上表的槽位命名）。
3. 栏目挂上去后运行生成脚本。工坊会自动加长一间，灯光、标签和目录跟着生成；想让它出现在一日动线里，在 `docs/js/config.js` 的 `DAY_STOPS_SPEC` 里补一站（工坊站只写 `roomId`，站位和路径自动算）。

某件家具太挤时，同理：给对应 `kind` 在 `docs/js/world.js` 的 `BAY_FURNISH` 里加一个槽位，再在 `anchors` 里声明。

## 项目结构

```
daily-hub/
├── .cursor/automations/   # Cursor Automation prompt + trigger 文件
├── data/                  # 站点配置、历史记录
├── docs/                  # GitHub Pages 根目录
│   ├── index.html         # 3D 房子首页
│   ├── home.css           # 首页 HUD
│   ├── data/sections.json # 栏目唯一数据源
│   ├── js/                # Three.js 场景（config 布局与动线 / world 建模 / lighting / app）
│   ├── feed.json          # 每日摘要（供房子侧栏读取）
│   ├── list.html          # 卡片目录（自动生成）
│   ├── style.css          # 卡片目录样式
│   └── archive/           # 每日归档
├── scripts/
│   └── generate.py        # 读 sections.json，抓取子页面，写 feed.json + list.html + README 栏目表
├── templates/
│   └── hub.html           # 卡片目录模板
└── .gitignore
```

## 手动运行

```bash
python3 scripts/generate.py
```

本地预览 3D 首页：

```bash
python3 -m http.server 4173 --directory docs
```

## 自动运行

通过 Cursor Automation 定时触发（cron: `0 12 * * *`），配置见 `.cursor/automations/`。
