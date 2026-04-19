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
    const leaderUserId = wxContext.OPENID || event.openid || '';
    const { productId, peopleRequired = 2, expireHours = 24 } = event;

    if (!leaderUserId) return fail('未获取到用户身份');
    if (!productId) return fail('缺少商品ID');

    const productRes = await db.collection('products').doc(productId).get();
    const product = productRes.data;

    if (!product) return fail('商品不存在');
    if (!product.groupRule || !product.groupRule.enabled) return fail('该商品暂不支持拼团');

    const expireAt = Date.now() + Number(expireHours) * 3600 * 1000;
    const addRes = await db.collection('groups').add({
      data: {
        productId,
        leaderUserId,
        peopleRequired: Number(peopleRequired),
        peopleJoined: 1,
        memberOpenids: [leaderUserId],
        memberAvatars: ['https://dummyimage.com/80x80/52c41a/ffffff&text=L'],
        expireAt,
        status: 'ongoing',
        createdAt: Date.now()
      }
    });

    return ok({
      id: addRes._id,
      productId,
      leaderUserId,
      peopleRequired: Number(peopleRequired),
      peopleJoined: 1,
      expireAt,
      status: 'ongoing'
    });
  } catch (err) {
    return fail(err.message || '发起拼团失败');
  }
};
