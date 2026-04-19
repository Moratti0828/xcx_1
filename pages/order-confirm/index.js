const { createOrder, payUnifiedOrder } = require('../../services/orderService');
const { getAddressList } = require('../../utils/storage');

Page({
  data: {
    items: [],
    amount: 0,
    shippingFee: 0,
    discount: 0,
    address: null,
    submitting: false
  },

  onLoad(query) {
    const items = query.items ? [JSON.parse(decodeURIComponent(query.items))] : [];
    const amount = items.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.qty || 1), 0);
    const addressList = getAddressList();
    this.setData({
      items,
      amount: Number(amount.toFixed(2)),
      address: addressList.find((item) => item.isDefault) || addressList[0] || null
    });
  },

  goAddress() {
    wx.navigateTo({ url: '/pages/address/index?select=1' });
  },

  async onSubmit() {
    if (this.data.submitting) return;
    if (!this.data.address) {
      wx.showToast({ title: '请先填写收货地址', icon: 'none' });
      return;
    }

    this.setData({ submitting: true });
    try {
      const order = await createOrder({
        items: this.data.items,
        shippingFee: this.data.shippingFee,
        discount: this.data.discount,
        address: this.data.address
      });

      const payRes = await payUnifiedOrder({ orderId: order.id, mockPaySuccess: true });
      const payment = payRes.paymentParams;

      try {
        await wx.requestPayment(payment);
      } catch (err) {
        wx.showToast({ title: '模拟支付已完成（开发占位）', icon: 'none' });
      }

      wx.showToast({ title: '下单成功', icon: 'success' });
      setTimeout(() => wx.redirectTo({ url: `/pages/order-detail/index?id=${order.id}` }), 500);
    } catch (err) {
    } finally {
      this.setData({ submitting: false });
    }
  }
});
