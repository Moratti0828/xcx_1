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
    const { orderId, mockPaySuccess = true } = event;
    if (!orderId) return fail('缺少订单ID');

    const now = Date.now();
    const paymentParams = {
      timeStamp: String(Math.floor(now / 1000)),
      nonceStr: `nonce_${now}`,
      package: `prepay_id=mock_${orderId}`,
      signType: 'MD5',
      paySign: 'MOCK_PAY_SIGN'
    };

    const nextStatus = mockPaySuccess ? { status: 'paid', payStatus: 'paid', paidAt: now } : { status: 'pending', payStatus: 'unpaid' };

    await db.collection('orders').doc(orderId).update({ data: nextStatus });

    return ok({
      orderId,
      paymentParams,
      mockPaySuccess,
      replaceTip: 'TODO: 接入真实微信支付时，替换本函数中 prepay_id 生成与签名逻辑'
    });
  } catch (err) {
    return fail(err.message || '支付下单失败');
  }
};
