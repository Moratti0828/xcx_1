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

    for (const item of items) {
      if (!item.productId || !item.qty) return fail('商品参数不完整');
      // Ensure quantity is a valid integer
      item.qty = Math.max(1, Math.floor(Number(item.qty)));
    }

    try {
      const transactionResult = await db.runTransaction(async transaction => {
        const productIds = items.map(i => i.productId);
        const productsRes = await transaction.collection('products')
          .where({ _id: _.in(productIds) })
          .get();
        
        const productMap = {};
        for (const p of productsRes.data) {
          productMap[p._id] = p;
        }

        let amount = 0;
        for (const item of items) {
          const product = productMap[item.productId];
          if (!product) {
            await transaction.rollback('商品不存在');
          }
          if (Number(product.stock) < item.qty) {
            await transaction.rollback(`${product.title} 库存不足`);
          }

          amount += Number(item.price) * item.qty;

          // Double check stock bounds in the query
          const updateRes = await transaction.collection('products')
            .where({ _id: item.productId, stock: _.gte(item.qty) })
            .update({
              data: {
                stock: _.inc(-item.qty),
                soldCount: _.inc(item.qty)
              }
            });
            
          if (updateRes.updated === 0) {
            await transaction.rollback(`并发冲突：${product.title} 库存不足`);
          }
        }

        amount = Number((amount + Number(shippingFee) - Number(discount)).toFixed(2));

        const addRes = await transaction.collection('orders').add({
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

        const userRes = await transaction.collection('users').where({ openid: userId }).get();
        if (userRes.data.length) {
          const user = userRes.data[0];
          const orderCount = Number(user.orderCount || 0) + 1;
          await transaction.collection('users').doc(user._id).update({
            data: {
              orderCount: _.inc(1),
              isVip: orderCount >= 3
            }
          });
        } // User count logic could also be separated or done asynchronously, but kept in tx for integrity

        return { id: addRes._id, amount };
      });

      return ok({
        id: transactionResult.id,
        amount: transactionResult.amount,
        status: 'pending',
        payStatus: 'unpaid'
      });
    } catch (txErr) {
      return fail(typeof txErr === 'string' ? txErr : (txErr.message || '系统繁忙，并发创建订单失败请重试'));
    }
  } catch (err) {
    return fail(err.message || '创建订单失败');
  }
};
