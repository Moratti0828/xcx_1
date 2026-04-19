const cloud = require('wx-server-sdk');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

function ok(data) {
  return { code: 0, data, message: 'ok' };
}

function fail(message) {
  return { code: -1, data: null, message };
}

exports.main = async (event) => {
  try {
    const wxContext = cloud.getWXContext();
    const userId = wxContext.OPENID || event.openid || '';
    const { status = 'all', page = 1, pageSize = 10, orderId = '' } = event;

    if (!userId) return fail('未获取到用户身份');

    if (orderId) {
      const orderRes = await db.collection('orders').doc(orderId).get();
      return ok({ order: orderRes.data });
    }

    const condition = { userId };
    if (status && status !== 'all') condition.status = status;

    const pageNum = Math.max(1, Number(page));
    const limitNum = Math.max(1, Math.min(20, Number(pageSize)));
    const skip = (pageNum - 1) * limitNum;

    const [listRes, countRes] = await Promise.all([
      db.collection('orders').where(condition).orderBy('createdAt', 'desc').skip(skip).limit(limitNum).get(),
      db.collection('orders').where(condition).count()
    ]);

    return ok({
      list: listRes.data,
      total: countRes.total,
      page: pageNum,
      pageSize: limitNum,
      hasMore: skip + listRes.data.length < countRes.total
    });
  } catch (err) {
    return fail(err.message || '查询订单失败');
  }
};
