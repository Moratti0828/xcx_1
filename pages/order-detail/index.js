const { getOrders } = require('../../services/orderService');

Page({
  data: {
    id: '',
    order: null,
    loading: true
  },

  onLoad(query) {
    this.setData({ id: query.id || '' });
    this.loadDetail();
  },

  async loadDetail() {
    this.setData({ loading: true });
    try {
      const data = await getOrders({ orderId: this.data.id });
      this.setData({ order: data.order || null, loading: false });
    } catch (err) {
      this.setData({ loading: false, order: null });
    }
  }
});
