const cloud = require('wx-server-sdk');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();
const _ = db.command;

function ok(data) {
  return { code: 0, data, message: 'ok' };
}

function fail(message) {
  return { code: -1, data: null, message };
}

exports.main = async (event) => {
  try {
    const {
      keyword = '',
      categoryId = '',
      sort = 'default',
      origin = '',
      freeShipping = false,
      page = 1,
      pageSize = 10,
      productId = ''
    } = event;

    if (productId) {
      const productRes = await db.collection('products').doc(productId).get();
      return ok({ product: productRes.data });
    }

    const condition = {};
    if (keyword.trim()) {
      condition.title = db.RegExp({ regexp: keyword.trim(), options: 'i' });
    }
    if (categoryId) condition.categoryId = categoryId;
    if (origin) condition.origin = db.RegExp({ regexp: origin, options: 'i' });
    if (freeShipping) condition.tags = _.in(['包邮']);

    let query = db.collection('products').where(condition);
    if (sort === 'priceAsc') query = query.orderBy('price', 'asc');
    else if (sort === 'priceDesc') query = query.orderBy('price', 'desc');
    else if (sort === 'soldDesc') query = query.orderBy('soldCount', 'desc');
    else query = query.orderBy('soldCount', 'desc').orderBy('price', 'asc');

    const pageNum = Math.max(1, Number(page));
    const limitNum = Math.max(1, Math.min(20, Number(pageSize)));
    const skip = (pageNum - 1) * limitNum;

    const [listRes, countRes, categoriesRes] = await Promise.all([
      query.skip(skip).limit(limitNum).get(),
      db.collection('products').where(condition).count(),
      db.collection('categories').orderBy('sort', 'asc').get()
    ]);

    return ok({
      list: listRes.data,
      page: pageNum,
      pageSize: limitNum,
      total: countRes.total,
      hasMore: skip + listRes.data.length < countRes.total,
      categories: categoriesRes.data
    });
  } catch (err) {
    return fail(err.message || '搜索失败');
  }
};
