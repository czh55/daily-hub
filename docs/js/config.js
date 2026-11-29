/**
 * 场景布局：几何、相机、一日动线。
 * 栏目、房间名称、锚点归属都在 docs/data/sections.json，这里只管「怎么建、放在哪」。
 */

export const AUTHOR = {
  name: "志恒",
  fullName: "陈志恒",
  role: "互联网研发",
  site: "https://chenzhiheng.cn",
};

export const DATA_URL = "./data/sections.json";

/**
 * 内容生态坐标（与房间正交）：
 * flow = 相对本人是进、出，还是先吃后吐；
 * media = 载体，可多选。
 */
export const FLOWS = {
  in: { id: "in", name: "输入" },
  out: { id: "out", name: "输出" },
  loop: { id: "loop", name: "进出" },
};

export const FLOW_ORDER = ["in", "out", "loop"];

export const MEDIA = {
  text: { id: "text", name: "文字" },
  audio: { id: "audio", name: "声音" },
  image: { id: "image", name: "图片" },
  video: { id: "video", name: "视频" },
};

export const MEDIA_ORDER = ["text", "audio", "image", "video"];

export function facetLabel(content) {
  if (!content) return "";
  const parts = [];
  if (content.flow && FLOWS[content.flow]) parts.push(FLOWS[content.flow].name);
  for (const id of MEDIA_ORDER) {
    if (content.media?.includes(id)) parts.push(MEDIA[id].name);
  }
  return parts.join(" · ");
}

/** 主屋各房间在世界坐标中的中心与范围（米），以及点进房间时的相机。 */
export const HOME_LAYOUT = {
  tea: {
    bounds: { x: -3.7, z: -3.1, w: 4.6, d: 4.2 },
    camera: { position: [-0.4, 5.4, 0.2], target: [-3.7, 0.55, -3.15] },
  },
  bedroom: {
    bounds: { x: -3.7, z: 0.5, w: 4.6, d: 3.0 },
    camera: { position: [-0.7, 5.2, 3.1], target: [-3.65, 0.5, 0.45] },
  },
  balcony: {
    bounds: { x: -3.7, z: 3.6, w: 4.6, d: 3.2 },
    camera: { position: [0.2, 5.4, 1.6], target: [-3.6, 0.45, 3.55] },
  },
  hall: {
    bounds: { x: 1.0, z: -3.9, w: 4.8, d: 2.6 },
    camera: { position: [1.1, 5.0, -0.6], target: [1.0, 0.5, -3.85] },
  },
  living: {
    bounds: { x: 1.0, z: 1.3, w: 4.8, d: 7.8 },
    camera: { position: [3.6, 5.6, -1.6], target: [0.7, 0.45, 1.35] },
  },
  kitchen: {
    bounds: { x: 4.7, z: 3.4, w: 2.6, d: 3.6 },
    camera: { position: [2.0, 5.0, 1.2], target: [4.65, 0.65, 3.35] },
  },
  dining: {
    bounds: { x: 4.7, z: 0.3, w: 2.6, d: 2.6 },
    camera: { position: [1.8, 4.9, 2.4], target: [4.6, 0.55, 0.25] },
  },
  bath: {
    bounds: { x: 4.7, z: -3.1, w: 2.6, d: 4.2 },
    camera: { position: [1.9, 4.8, -1.1], target: [4.6, 0.6, -3.1] },
  },
};

/**
 * 工坊附楼：在主屋西南，从东往西按工位排开。
 * 北侧是贯通走廊（半墙，方便从主屋方向看进去），南侧靠墙摆家具。
 * 连廊从茶室南门（x = doorX）下来，进工坊北门。
 */
export const WORKSHOP = {
  eastX: -1.6,
  bayWidth: 2.8,
  northZ: -7.4,
  depth: 3.2,
  corridorZ: -7.9,
  standZ: -8.75,
  doorX: -3.8,
  houseSouthZ: -5.26,
  reserveBays: 1,
};

/** 茶室内东西向的走道，连着客厅侧的门和南门。 */
const TEA_AISLE_Z = -3.3;

export function workshopBays(roomIds) {
  const { eastX, bayWidth, northZ, depth } = WORKSHOP;
  return roomIds.map((id, index) => ({
    id,
    index,
    bounds: {
      x: eastX - bayWidth * (index + 0.5),
      z: northZ - depth / 2,
      w: bayWidth,
      d: depth,
    },
  }));
}

export function workshopExtent(bayCount) {
  const { eastX, bayWidth, northZ, depth, reserveBays } = WORKSHOP;
  return {
    eastX,
    westX: eastX - bayWidth * bayCount,
    reserveWestX: eastX - bayWidth * (bayCount + reserveBays),
    northZ,
    southZ: northZ - depth,
  };
}

/** 从北偏东上方斜看工位，越过连廊顶和北侧半墙；x 偏移不能超出东山墙，否则会被墙挡住。 */
function bayCamera(b) {
  return {
    position: [b.x + 1.2, 6.6, b.z + 4.2],
    target: [b.x - 0.1, 0.5, b.z - 0.4],
  };
}

export const GOD_VIEW = {
  position: [8.0, 23.2, 12.6],
  target: [-2.2, 0.15, -3.6],
};

/** 默认停在蓝调这一站。 */
export const DEFAULT_STOP_ID = "bluehour";

/**
 * 一日动线。via 是从上一点走到此站的走廊坐标（xz），避免穿墙。
 * anchors 可以写锚点 id，也可以直接写房间 id（= 该房间全部锚点）。
 * 工坊站只写 roomId，站位、相机和进出工坊的路径按工位位置自动生成；
 * 其 via 只写主屋内走到茶室门口前的那一段。
 */
const DAY_STOPS_SPEC = [
  {
    id: "wake",
    time: "07:00",
    title: "醒来",
    roomId: "bedroom",
    stand: [-3.5, 0.35],
    via: [],
    camera: [-1.6, 4.6, 2.4],
    lookAt: [-3.6, 0.7, 0.45],
    anchors: ["bedroom.frames"],
    narrative:
      "窗帘缝里还是冷蓝。他坐起来，目光先落到墙上那几张照片——昨天的光，今天还在。系列画廊也在同一面墙上。",
  },
  {
    id: "wash",
    time: "07:25",
    title: "洗漱",
    roomId: "bath",
    stand: [4.55, -3.15],
    via: [
      [-0.95, 0.4],
      [1.05, 0.35],
      [1.05, -3.3],
      [4.5, -3.3],
    ],
    camera: [2.2, 4.2, -1.4],
    lookAt: [4.6, 0.8, -3.1],
    anchors: [],
    narrative:
      "水声很短。镜子里的人还没完全醒，但一天已经开始了。这间屋子不对外分享，只负责把他洗干净。",
  },
  {
    id: "cook-morning",
    time: "07:50",
    title: "做早餐",
    roomId: "kitchen",
    stand: [4.55, 3.45],
    via: [
      [1.05, -3.3],
      [1.05, 0.35],
      [4.55, 0.3],
      [4.55, 3.4],
    ],
    camera: [2.4, 4.4, 1.6],
    lookAt: [4.65, 0.85, 3.35],
    anchors: ["kitchen.board"],
    narrative:
      "实木台面上切开一块面包。咖啡机低低响着。等水开的空档，他看一眼冰箱门上的价格板：油、铜、麦子、房子，昨天又各自动了一点。这是家里最朴素的仪式，和代码无关。",
  },
  {
    id: "breakfast",
    time: "08:15",
    title: "早餐与播客",
    roomId: "dining",
    stand: [4.5, 0.25],
    via: [[4.55, 0.3]],
    camera: [2.1, 4.3, 2.1],
    lookAt: [4.6, 0.75, 0.25],
    anchors: ["dining.table"],
    narrative:
      "一个人吃，耳机里有别人的思考，桌上也放着他自己十年一期的系列。听完别人，再写下才岁。",
  },
  {
    id: "craft",
    time: "09:00",
    title: "硬功",
    roomId: "craft",
    via: [
      [1.05, 0.35],
      [1.05, -3.3],
    ],
    narrative:
      "穿过茶室和连廊，进工坊。坐下第一件事是硬功：一道算法，把一个名词拆到深处；再把今天新懂的一层写成增量，偶尔把一次经历固化成流水线。",
  },
  {
    id: "voice",
    time: "10:30",
    title: "开口",
    roomId: "voice",
    narrative:
      "隔壁一间是练嘴的。英语四模块把嘴打开，改写一句，表达系统接着练，再对着空气把一件事说透。",
  },
  {
    id: "culture",
    time: "11:40",
    title: "修养",
    roomId: "culture",
    narrative:
      "最里间安静些。迁一条旧笔记，读一篇 Substack，跟一周的主题；再看一组配色和留白，练一眼判断好坏。",
  },
  {
    id: "lunch",
    time: "12:40",
    title: "午餐",
    roomId: "dining",
    stand: [4.5, 0.25],
    via: [
      [1.05, -3.3],
      [1.05, 0.35],
      [4.5, 0.3],
    ],
    camera: [2.0, 4.2, 2.0],
    lookAt: [4.6, 0.7, 0.25],
    anchors: ["dining.table"],
    narrative:
      "走回主屋，简单吃一点。中午的光已经偏白，他还没准备好离开这张桌子太久——耳机可以先摘下。",
  },
  {
    id: "music",
    time: "14:20",
    title: "音乐与歌词",
    roomId: "living",
    stand: [0.35, 1.55],
    via: [[1.05, 0.4], [0.4, 1.5]],
    camera: [3.2, 4.6, -0.8],
    lookAt: [0.7, 0.6, 1.6],
    anchors: ["living.player"],
    narrative:
      "下午的沙发陷下去一点。唱片转着，他跟着一句英文歌词把情绪拆开看。研发之外，这是他真正的耳朵。",
  },
  {
    id: "video",
    time: "16:00",
    title: "影像",
    roomId: "living",
    stand: [0.85, 0.85],
    via: [[0.8, 1.1]],
    camera: [3.4, 4.5, -1.2],
    lookAt: [1.1, 0.65, 1.4],
    anchors: ["living.tv"],
    narrative:
      "电视里是别人的剪辑和别人的剧本。他看完，会留下自己的总结——看，也是一种书写。",
  },
  {
    id: "bluehour",
    time: "17:40",
    title: "蓝调",
    roomId: "balcony",
    stand: [-3.7, 3.65],
    via: [
      [1.05, 1.4],
      [1.05, 3.55],
      [-3.6, 3.55],
    ],
    camera: [-0.6, 4.8, 1.4],
    lookAt: [-3.6, 0.7, 3.55],
    anchors: ["balcony.map", "balcony.tripod"],
    narrative:
      "天色沉成蓝调。西边只剩一层薄暖。他站在栏杆边想下一趟路，也记下退休后想做的那一百件事，偶尔举起相机。房子此刻最像他本人。",
  },
  {
    id: "cook-evening",
    time: "19:00",
    title: "晚饭",
    roomId: "kitchen",
    stand: [4.55, 3.45],
    via: [
      [1.05, 3.55],
      [1.05, 0.35],
      [4.55, 0.3],
      [4.55, 3.4],
    ],
    camera: [2.3, 4.3, 1.5],
    lookAt: [4.65, 0.8, 3.35],
    anchors: [],
    narrative:
      "再回到灶台。一天里第二次认真对待食物。锅沿的水汽比屏幕温和得多。",
  },
  {
    id: "night-living",
    time: "20:30",
    title: "夜里的客厅",
    roomId: "living",
    stand: [0.55, 1.45],
    via: [[4.55, 0.3], [1.05, 0.4], [0.55, 1.4]],
    camera: [3.3, 4.4, -0.9],
    lookAt: [0.8, 0.55, 1.5],
    anchors: ["living.player", "living.tv"],
    narrative:
      "灯只开一盏。继续一段剧，或把白天的声音再听一遍。客厅把晚上慢慢收窄。",
  },
  {
    id: "sleep",
    time: "22:40",
    title: "睡前",
    roomId: "bedroom",
    stand: [-3.55, 0.4],
    via: [
      [1.05, 0.4],
      [-0.95, 0.4],
      [-3.5, 0.4],
    ],
    camera: [-1.5, 4.4, 2.5],
    lookAt: [-3.6, 0.65, 0.45],
    anchors: ["bedroom.frames"],
    narrative:
      "墙上的照片暗下来。他躺下之前，房间把这一天轻轻收好。明天会再从同一面墙开始。",
  },
];

/** 把 sections.json 整理成可查询的注册表。 */
export function buildRegistry(data) {
  const warn = (msg) => console.warn(`[sections] ${msg}`);
  const zones = Object.fromEntries((data.zones || []).map((z) => [z.id, z]));
  const rooms = {};
  for (const r of data.rooms || []) {
    if (!zones[r.zone]) warn(`房间 ${r.id} 的 zone「${r.zone}」未定义`);
    rooms[r.id] = { ...r, anchors: [] };
  }
  const anchors = {};
  for (const a of data.anchors || []) {
    if (!rooms[a.room]) {
      warn(`锚点 ${a.id} 指向未定义的房间 ${a.room}`);
      continue;
    }
    anchors[a.id] = a;
    rooms[a.room].anchors.push(a.id);
  }
  const sections = {};
  const byAnchor = {};
  const byRoom = {};
  const order = [];
  for (const s of data.sections || []) {
    const roomIds = [];
    for (const aid of s.anchors || []) {
      const a = anchors[aid];
      if (!a) {
        warn(`栏目 ${s.id} 挂在未定义的锚点 ${aid}`);
        continue;
      }
      (byAnchor[aid] ||= []).push(s.id);
      if (!roomIds.includes(a.room)) roomIds.push(a.room);
    }
    if (!roomIds.length) warn(`栏目 ${s.id} 没有挂到任何房间`);
    sections[s.id] = { ...s, rooms: roomIds };
    for (const rid of roomIds) (byRoom[rid] ||= []).push(s.id);
    order.push(s.id);
  }

  return {
    zones,
    rooms,
    anchors,
    sections,
    order,
    roomOf(anchorId) {
      return anchors[anchorId]?.room;
    },
    sectionsAt(anchorId) {
      return byAnchor[anchorId] || [];
    },
    sectionsInRoom(roomId) {
      return byRoom[roomId] || [];
    },
    roomsInZone(zoneId) {
      return (data.rooms || []).filter((r) => r.zone === zoneId).map((r) => r.id);
    },
    /** 锚点 id 或房间 id 列表 → 去重后的栏目 id（按数据文件顺序）。 */
    resolve(refs) {
      const hit = new Set();
      for (const ref of refs || []) {
        const ids = rooms[ref] ? this.sectionsInRoom(ref) : this.sectionsAt(ref);
        for (const id of ids) hit.add(id);
      }
      return order.filter((id) => hit.has(id));
    },
  };
}

function buildStops(registry, rooms) {
  const { doorX, corridorZ, standZ } = WORKSHOP;
  const stops = [];
  let prevBayX = null;
  for (const spec of DAY_STOPS_SPEC) {
    const room = rooms[spec.roomId];
    if (!room) continue;
    const stop = { ...spec };
    if (room.zone === "workshop") {
      const b = room.bounds;
      stop.stand = [b.x, standZ];
      stop.camera = [b.x + 1.2, 6.0, b.z + 3.6];
      stop.lookAt = [b.x - 0.1, 0.6, b.z - 0.5];
      stop.via =
        prevBayX == null
          ? [...(spec.via || []), [doorX, TEA_AISLE_Z], [doorX, corridorZ], [b.x, corridorZ]]
          : [[prevBayX, corridorZ], [b.x, corridorZ]];
      prevBayX = b.x;
    } else if (prevBayX != null) {
      stop.via = [[prevBayX, corridorZ], [doorX, corridorZ], [doorX, TEA_AISLE_Z], ...spec.via];
      prevBayX = null;
    }
    stop.anchors = spec.anchors || [spec.roomId];
    stop.contentIds = registry.resolve(stop.anchors);
    stops.push(stop);
  }
  return stops;
}

/** 数据 + 布局 → 场景需要的一切：房间几何、工位、动线、注册表。 */
export function createLayout(data) {
  const registry = buildRegistry(data);
  const bayIds = registry.roomsInZone("workshop");
  const bays = workshopBays(bayIds);
  const rooms = {};
  for (const r of data.rooms || []) {
    if (r.zone === "workshop") {
      const bay = bays.find((b) => b.id === r.id);
      rooms[r.id] = { ...registry.rooms[r.id], bounds: bay.bounds, camera: bayCamera(bay.bounds) };
    } else if (HOME_LAYOUT[r.id]) {
      rooms[r.id] = { ...registry.rooms[r.id], ...HOME_LAYOUT[r.id] };
    } else {
      console.warn(`[sections] 主屋房间 ${r.id} 没有布局，已跳过`);
    }
  }
  return {
    registry,
    rooms,
    bays,
    extent: workshopExtent(bays.length),
    stops: buildStops(registry, rooms),
  };
}

export async function loadLayout(url = DATA_URL) {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(`sections.json HTTP ${res.status}`);
  return createLayout(await res.json());
}
