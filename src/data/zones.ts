import type { DeploymentZone } from '@/types';

/**
 * London deployment zones — 30 locations covering parks, offices, and greenhouses.
 * Coordinates sourced from OpenStreetMap and London Data Store.
 */
export const LONDON_ZONES: DeploymentZone[] = [
  // ═══ Royal Parks ═══
  { id: 'z01', name: '海德Park', type: 'park', lat: 51.5073, lng: -0.1657, area_sqm: 1_420_000, description: '伦敦最大皇家Park之一，夏季日均18-22°C，适合大型户外装置', plant_capacity: 50 },
  { id: 'z02', name: '摄政Park', type: 'park', lat: 51.5322, lng: -0.1566, area_sqm: 1_660_000, description: '玛丽皇后花园玫瑰品丰富，人植共存理想场所', plant_capacity: 40 },
  { id: 'z03', name: '格林威治Park', type: 'park', lat: 51.4767, lng: 0.0000, area_sqm: 740_000, description: '本初子午线所在地，视野开阔日照充足', plant_capacity: 35 },
  { id: 'z04', name: '里士满Park', type: 'park', lat: 51.4491, lng: -0.2736, area_sqm: 9_550_000, description: '伦敦最大皇家Park，鹿群栖息，自然生态极佳', plant_capacity: 80 },
  { id: 'z05', name: '圣詹姆斯Park', type: 'park', lat: 51.5024, lng: -0.1348, area_sqm: 230_000, description: '白金汉宫旁，市中心核心绿地，游客密集', plant_capacity: 15 },
  { id: 'z06', name: '肯辛顿花园', type: 'park', lat: 51.5062, lng: -0.1797, area_sqm: 1_110_000, description: '毗邻海德Park，肯辛顿宫所在地，环境优雅', plant_capacity: 30 },
  { id: 'z07', name: '巴特西Park', type: 'park', lat: 51.4793, lng: -0.1568, area_sqm: 830_000, description: '泰晤士河南岸，New巴特西电站商圈配套', plant_capacity: 25 },
  { id: 'z08', name: '维多利亚Park', type: 'park', lat: 51.5343, lng: -0.0384, area_sqm: 860_000, description: '东伦敦最大绿地，社区活跃，适合社区装置', plant_capacity: 30 },

  // ═══ Financial / Commercial Offices ═══
  { id: 'z09', name: '金丝雀码头', type: 'office_indoor', lat: 51.5054, lng: -0.0235, area_sqm: 5_000, description: '伦敦金融区高端Office空间，中央空调恒温', plant_capacity: 15 },
  { id: 'z10', name: '碎片大厦', type: 'office_indoor', lat: 51.5045, lng: -0.0865, area_sqm: 3_000, description: '伦敦地标，大窗采光充足，适合展示性部署', plant_capacity: 10 },
  { id: 'z11', name: '伦敦金融城', type: 'office_indoor', lat: 51.5155, lng: -0.0861, area_sqm: 8_000, description: '全球金融中心，高端企业总部密集', plant_capacity: 25 },
  { id: 'z12', name: '国王十字Office区', type: 'office_indoor', lat: 51.5337, lng: -0.1231, area_sqm: 6_000, description: 'Google/DeepMind总部所在，科技氛围浓厚', plant_capacity: 20 },
  { id: 'z13', name: '帕丁顿盆地', type: 'office_indoor', lat: 51.5189, lng: -0.1771, area_sqm: 4_000, description: '运河畔现代Office区，水景+绿化融合', plant_capacity: 12 },
  { id: 'z14', name: '白城广场', type: 'office_indoor', lat: 51.5098, lng: -0.2268, area_sqm: 5_500, description: '西伦敦新兴商业中心，前BBC总部改造', plant_capacity: 15 },

  // ═══ Greenhouses / Botanic ═══
  { id: 'z15', name: '邱园Greenhouse群', type: 'greenhouse', lat: 51.4787, lng: -0.2956, area_sqm: 500, description: '皇家植物园，世界遗产，可控Greenhouse环境', plant_capacity: 30 },
  { id: 'z16', name: '切尔西药用植物园', type: 'greenhouse', lat: 51.4851, lng: -0.1629, area_sqm: 200, description: '英国最古老植物园之一，药用植物专类', plant_capacity: 8 },
  { id: 'z17', name: '巴比肯Greenhouse', type: 'greenhouse', lat: 51.5198, lng: -0.0939, area_sqm: 300, description: '伦敦城内TropicalGreenhouse，建筑与自然融合', plant_capacity: 10 },
  { id: 'z18', name: '水晶宫ParkGreenhouse', type: 'greenhouse', lat: 51.4213, lng: -0.0699, area_sqm: 250, description: '南伦敦历史Greenhouse遗址重建，社区Greenhouse', plant_capacity: 8 },

  // ═══ Major Public Spaces ═══
  { id: 'z19', name: '奥林匹克Park', type: 'park', lat: 51.5386, lng: -0.0164, area_sqm: 2_260_000, description: '2012奥运遗产，现代化景观设计，大面积开放空间', plant_capacity: 45 },
  { id: 'z20', name: '汉普斯特德荒野', type: 'park', lat: 51.5641, lng: -0.1705, area_sqm: 3_200_000, description: '北伦敦高地，可俯瞰全城，自然野趣', plant_capacity: 35 },
  { id: 'z21', name: '克拉珀姆公地', type: 'park', lat: 51.4576, lng: -0.1517, area_sqm: 890_000, description: '南伦敦大型公地，运动休闲设施完善', plant_capacity: 25 },

  // ═══ Tech / Innovation Parks ═══
  { id: 'z22', name: 'Here East创新园', type: 'office_indoor', lat: 51.5461, lng: -0.0211, area_sqm: 7_000, description: '奥运广播中心改造，科技初创聚集地', plant_capacity: 20 },
  { id: 'z23', name: '帝国理工白城校区', type: 'office_indoor', lat: 51.5116, lng: -0.2246, area_sqm: 4_500, description: '帝国理工新校区，科研创新氛围', plant_capacity: 15 },
  { id: 'z24', name: '伦敦桥科创区', type: 'office_indoor', lat: 51.5055, lng: -0.0875, area_sqm: 3_500, description: '南岸科技创新带，邻近碎片大厦', plant_capacity: 12 },

  // ═══ Ecology / Nature Reserves ═══
  { id: 'z25', name: '伦敦湿地中心', type: 'greenhouse', lat: 51.4786, lng: -0.2343, area_sqm: 420, description: '巴恩斯湿地保护区，鸟类栖息d堂', plant_capacity: 6 },
  { id: 'z26', name: '摄政运河生态廊道', type: 'park', lat: 51.5372, lng: -0.1472, area_sqm: 150_000, description: '运河沿线连续绿地，线性生态空间', plant_capacity: 20 },
  { id: 'z27', name: '沃瑟姆斯托湿地', type: 'park', lat: 51.5792, lng: -0.0524, area_sqm: 2_110_000, description: '欧洲最大城市湿地，生物多样性丰富', plant_capacity: 40 },
  { id: 'z28', name: '李谷区域Park', type: 'park', lat: 51.6143, lng: -0.0280, area_sqm: 4_000_000, description: '伦敦北部大型区域Park，河流谷地生态', plant_capacity: 50 },

  // ═══ Cultural / Museum Gardens ═══
  { id: 'z29', name: '霍尼曼博物馆花园', type: 'park', lat: 51.4439, lng: -0.0611, area_sqm: 65_000, description: '南伦敦文化地标，教育+自然结合', plant_capacity: 10 },
  { id: 'z30', name: '切尔西花卉展场地', type: 'park', lat: 51.4866, lng: -0.1575, area_sqm: 45_000, description: '皇家园艺学会总部，全球顶级花展举办地', plant_capacity: 15 },
];
