const cloud = require('wx-server-sdk');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

function ok(data) {
  return { code: 0, data, message: 'ok' };
}

const categories = [
  { id: 'c1', name: '水果', icon: '🍎', sort: 1 },
  { id: 'c2', name: '菌菇', icon: '🍄', sort: 2 },
  { id: 'c3', name: '粮油', icon: '🌾', sort: 3 },
  { id: 'c4', name: '干货', icon: '🥜', sort: 4 },
  { id: 'c5', name: '特色礼盒', icon: '🎁', sort: 5 }
];

const banners = [
  { image: 'https://dummyimage.com/750x320/e8f5e9/52c41a&text=春季鲜果节', title: '春季鲜果节 全场满99减20', targetType: 'list', targetId: 'c1', sort: 1 },
  { image: 'https://dummyimage.com/750x320/fff1f0/ff4d4f&text=拼团立省30%25', title: '产地直采拼团专区', targetType: 'group', targetId: '', sort: 2 },
  { image: 'https://dummyimage.com/750x320/f6ffed/389e0d&text=菌菇上新', title: '山珍菌菇今日上新', targetType: 'list', targetId: 'c2', sort: 3 },
  { image: 'https://dummyimage.com/750x320/fffbe6/faad14&text=粮油安心购', title: '粮油专区 低至8.8折', targetType: 'list', targetId: 'c3', sort: 4 },
  { image: 'https://dummyimage.com/750x320/f0f5ff/2f54eb&text=公益助农', title: '公益助农计划 每单捐1元', targetType: 'news', targetId: '', sort: 5 }
];

const links = [
  { cover: 'https://dummyimage.com/240x160/f6ffed/52c41a&text=助农资讯', title: '云南苹果迎来丰收季，冷链运输保障新鲜直达', source: '农业农村报', publishAt: 1712361600000, url: 'https://example.com/news/apple-yunnan' },
  { cover: 'https://dummyimage.com/240x160/fff1f0/ff4d4f&text=乡村振兴', title: '电商平台助力山区菌菇走向全国市场', source: '中国新闻网', publishAt: 1712275200000, url: 'https://example.com/news/mushroom' },
  { cover: 'https://dummyimage.com/240x160/f9f0ff/722ed1&text=公益活动', title: '公益组织联合企业发起爱心粮油计划', source: '公益时报', publishAt: 1712188800000, url: 'https://example.com/news/grain' },
  { cover: 'https://dummyimage.com/240x160/e6fffb/13c2c2&text=产地直采', title: '广西沃柑从枝头到餐桌仅需48小时', source: '央广网', publishAt: 1712102400000, url: 'https://example.com/news/orange' },
  { cover: 'https://dummyimage.com/240x160/fffbe6/faad14&text=质量检测', title: '多地农产品检测合格率持续提升', source: '新华社', publishAt: 1712016000000, url: 'https://example.com/news/report' }
];

const products = [
  {
    id: 'p1',
    title: '陕西洛川红富士苹果 5斤装',
    cover: 'https://dummyimage.com/500x500/f6ffed/52c41a&text=红富士苹果',
    images: [
      'https://dummyimage.com/750x750/f6ffed/52c41a&text=苹果主图1',
      'https://dummyimage.com/750x750/fff1f0/ff4d4f&text=苹果果园图',
      'https://dummyimage.com/750x750/f0f5ff/2f54eb&text=苹果细节图'
    ],
    origin: '陕西洛川',
    price: 49.9,
    vipPrice: 45.9,
    groupPrice: 39.9,
    stock: 236,
    categoryId: 'c1',
    tags: ['热销', '包邮', '新品'],
    soldCount: 1280,
    traceability: {
      lab: '西北农产品质量检测中心',
      date: '2026-03-20',
      reportImages: [
        'https://dummyimage.com/800x1100/ffffff/333333&text=检测报告A',
        'https://dummyimage.com/800x1100/ffffff/333333&text=检测报告B'
      ],
      note: '农残与重金属检测合格'
    },
    groupRule: { enabled: true, people: 3, expireHours: 24 },
    specs: [{ name: '规格', options: ['5斤装', '10斤装'] }],
    freight: 0,
    shipFrom: '陕西延安'
  },
  {
    id: 'p2',
    title: '东北黑木耳 干货 250g',
    cover: 'https://dummyimage.com/500x500/f6ffed/389e0d&text=东北黑木耳',
    images: ['https://dummyimage.com/750x750/f6ffed/389e0d&text=黑木耳主图'],
    origin: '黑龙江牡丹江',
    price: 36.8,
    vipPrice: 32.8,
    groupPrice: 29.9,
    stock: 340,
    categoryId: 'c2',
    tags: ['包邮', '高蛋白'],
    soldCount: 893,
    traceability: {
      lab: '黑龙江食用菌检验所',
      date: '2026-03-15',
      reportImages: ['https://dummyimage.com/800x1100/ffffff/333333&text=黑木耳检测报告'],
      note: '无硫熏处理，含水率达标'
    },
    groupRule: { enabled: true, people: 2, expireHours: 24 },
    specs: [{ name: '净含量', options: ['250g', '500g'] }],
    freight: 0,
    shipFrom: '黑龙江'
  },
  {
    id: 'p3',
    title: '有机山茶油 500ml 冷榨',
    cover: 'https://dummyimage.com/500x500/fffbe6/faad14&text=山茶油',
    images: ['https://dummyimage.com/750x750/fffbe6/faad14&text=山茶油主图'],
    origin: '湖南永州',
    price: 98,
    vipPrice: 89,
    groupPrice: 79,
    stock: 128,
    categoryId: 'c3',
    tags: ['礼盒', '品质保障'],
    soldCount: 467,
    traceability: {
      lab: '湖南省食用油检测中心',
      date: '2026-03-18',
      reportImages: ['https://dummyimage.com/800x1100/ffffff/333333&text=茶油检测报告'],
      note: '酸价过氧化值合格'
    },
    groupRule: { enabled: true, people: 5, expireHours: 24 },
    specs: [{ name: '规格', options: ['500ml', '1L'] }],
    freight: 8,
    shipFrom: '湖南'
  },
  {
    id: 'p4',
    title: '宁夏枸杞 特级 500g',
    cover: 'https://dummyimage.com/500x500/fff1f0/ff4d4f&text=宁夏枸杞',
    images: ['https://dummyimage.com/750x750/fff1f0/ff4d4f&text=宁夏枸杞主图'],
    origin: '宁夏中卫',
    price: 65,
    vipPrice: 59,
    groupPrice: 52,
    stock: 188,
    categoryId: 'c4',
    tags: ['热销', '包邮'],
    soldCount: 706,
    traceability: {
      lab: '宁夏农产品检测中心',
      date: '2026-03-16',
      reportImages: ['https://dummyimage.com/800x1100/ffffff/333333&text=枸杞检测报告'],
      note: '硫残留检测未检出'
    },
    groupRule: { enabled: true, people: 3, expireHours: 24 },
    specs: [{ name: '净含量', options: ['250g', '500g'] }],
    freight: 0,
    shipFrom: '宁夏'
  },
  {
    id: 'p5',
    title: '助农特色礼盒（苹果+木耳+山茶油）',
    cover: 'https://dummyimage.com/500x500/f0f5ff/2f54eb&text=助农礼盒',
    images: ['https://dummyimage.com/750x750/f0f5ff/2f54eb&text=礼盒主图'],
    origin: '多产地联合',
    price: 168,
    vipPrice: 149,
    groupPrice: 129,
    stock: 96,
    categoryId: 'c5',
    tags: ['公益', '礼盒', '包邮'],
    soldCount: 315,
    traceability: {
      lab: '国家农产品质量安全中心',
      date: '2026-03-22',
      reportImages: ['https://dummyimage.com/800x1100/ffffff/333333&text=礼盒检测报告'],
      note: '组合产品批次检测合格'
    },
    groupRule: { enabled: true, people: 2, expireHours: 24 },
    specs: [{ name: '规格', options: ['标准礼盒', '臻选礼盒'] }],
    freight: 0,
    shipFrom: '全国仓'
  }
];

async function upsertById(collectionName, rows) {
  const col = db.collection(collectionName);
  for (const row of rows) {
    const existing = await col.where({ id: row.id }).get();
    if (existing.data.length) {
      await col.doc(existing.data[0]._id).update({ data: row });
    } else {
      await col.add({ data: row });
    }
  }
}

exports.main = async () => {
  await upsertById('categories', categories);
  await upsertById('products', products);

  const bannerCol = db.collection('banners');
  const linkCol = db.collection('links');

  const oldBanners = await bannerCol.limit(100).get();
  await Promise.all(oldBanners.data.map((item) => bannerCol.doc(item._id).remove()));
  for (const item of banners) {
    await bannerCol.add({ data: item });
  }

  const oldLinks = await linkCol.limit(100).get();
  await Promise.all(oldLinks.data.map((item) => linkCol.doc(item._id).remove()));
  for (const item of links) {
    await linkCol.add({ data: item });
  }

  return ok({ categories: categories.length, products: products.length, banners: banners.length, links: links.length });
};
