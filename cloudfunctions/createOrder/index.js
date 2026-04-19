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
    const wxContext = cloud.getWXContext();
    const userId = wxContext.OPENID || event.openid || '';
    const { items = [], groupId = '', address = {}, shippingFee = 0, discount = 0 } = event;

    if (!userId) return fail('未获取到用户身份');
    if (!Array.isArray(items) || !items.length) return fail('订单商品不能为空');

    let amount = 0;
    for (const item of items) {
      if (!item.productId || !item.qty) return fail('商品参数不完整');
      const productRes = await db.collection('products').doc(item.productId).get();
      const product = productRes.data;
      if (!product) return fail('商品不存在');
      if (Number(product.stock) < Number(item.qty)) return fail(`${product.title} 库存不足`);

      amount += Number(item.price) * Number(item.qty);

      await db.collection('products').doc(item.productId).update({
        data: {
          stock: _.inc(-Number(item.qty)),
          soldCount: _.inc(Number(item.qty))
        }
      });
    }

    amount = Number((amount + Number(shippingFee) - Number(discount)).toFixed(2));

    const addRes = await db.collection('orders').add({
      data: {
        userId,
        items,
        amount,
        status: 'pending',
        payStatus: 'unpaid',
        groupId: groupId || null,
        address,
        shippingFee: Number(shippingFee),
        discount: Number(discount),
        createdAt: Date.now()
      }
    });

    const userRes = await db.collection('users').where({ openid: userId }).get();
    if (userRes.data.length) {
      const user = userRes.data[0];
      const orderCount = Number(user.orderCount || 0) + 1;
      await db.collection('users').doc(user._id).update({
        data: {
          orderCount,
          isVip: orderCount >= 3
        }
      });
    }

    return ok({
      id: addRes._id,
      amount,
      status: 'pending',
      payStatus: 'unpaid'
    });
  } catch (err) {
    return fail(err.message || '创建订单失败');
  }
};
