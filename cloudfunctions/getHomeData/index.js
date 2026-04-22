const cloud = require('wx-server-sdk');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

function ok(data) {
  return { code: 0, data, message: 'ok' };
}

function fail(message) {
  return { code: -1, data: null, message };
}

async function ensureUser(openid) {
  const users = db.collection('users');
  const userRes = await users.where({ openid }).get();
  if (userRes.data.length) return userRes.data[0];

  const newUser = {
    openid,
    orderCount: 0,
    isVip: false,
    nickName: '微信用户',
    avatarUrl: 'https://dummyimage.com/120x120/e8f5e9/52c41a&text=U'
  };
  await users.add({ data: newUser });
  return newUser;
}

exports.main = async (event) => {
  try {
    const wxContext = cloud.getWXContext();
    const openid = wxContext.OPENID || event.openid || '';
    const action = event.action || '';

    if (!openid) return fail('未获取到用户身份');

    if (action === 'initUser') {
      const user = await ensureUser(openid);
      return ok({ user });
    }

    // List view projection fields
    const productListFields = {
      _id: 1, title: 1, cover: 1, price: 1, groupPrice: 1, soldCount: 1, stock: 1, tags: 1
    };

    const [user, banners, categories, groups, links, recommend, vipList] = await Promise.all([
      // Do not block home API on user creation unless specifically needed, but to avoid changing front-end behavior significantly we still return it
      ensureUser(openid).catch(() => null),
      db.collection('banners').orderBy('sort', 'asc').limit(5).get(),
      db.collection('categories').orderBy('sort', 'asc').limit(10).get(),
      db.collection('groups').where({ status: 'ongoing' }).orderBy('expireAt', 'asc').limit(10).get(),
      db.collection('links').orderBy('publishAt', 'desc').limit(6).get(),
      db.collection('products').field(productListFields).orderBy('soldCount', 'desc').skip(Number(event.skip || 0)).limit(Number(event.limit || 10)).get(),
      db.collection('products').where({ stock: db.command.gt(0) }).field(productListFields).orderBy('groupPrice', 'asc').limit(6).get()
    ]);

    return ok({
      user,
      banners: banners.data,
      categories: categories.data,
      groups: groups.data,
      links: links.data,
      recommendProducts: recommend.data,
      vipProducts: vipList.data,
      hasMore: recommend.data.length === Number(event.limit || 10)
    });
  } catch (err) {
    return fail(err.message || '首页数据加载失败');
  }
};
