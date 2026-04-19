const { getOrders } = require('../../services/orderService');

Page({
  data: {
    tabs: [
      { label: '全部', value: 'all' },
      { label: '待支付', value: 'pending' },
      { label: '已支付', value: 'paid' },
      { label: '已取消', value: 'canceled' }
    ],
    status: 'all',
    list: [],
    page: 1,
    hasMore: true,
    loading: true,
    loadingMore: false
  },

  onShow() {
    const preset = wx.getStorageSync('order_status_tab');
    if (preset) {
      wx.removeStorageSync('order_status_tab');
      this.setData({ status: preset }, () => this.loadList(true));
      return;
    }
    this.loadList(true);
  },


  onPullDownRefresh() {
    this.loadList(true).finally(() => wx.stopPullDownRefresh());
  },

  onReachBottom() {
    if (this.data.hasMore && !this.data.loadingMore) this.loadList(false);
  },

  async loadList(reset = false) {
    const nextPage = reset ? 1 : this.data.page + 1;
    this.setData({ loading: reset, loadingMore: !reset });
    try {
      const data = await getOrders({ status: this.data.status, page: nextPage, pageSize: 10 });
      this.setData({
        list: reset ? data.list || [] : this.data.list.concat(data.list || []),
        page: nextPage,
        hasMore: !!data.hasMore,
        loading: false,
        loadingMore: false
      });
    } catch (err) {
      this.setData({ loading: false, loadingMore: false });
    }
  },

  switchTab(e) {
    this.setData({ status: e.currentTarget.dataset.value }, () => this.loadList(true));
  },

  goDetail(e) {
    wx.navigateTo({ url: `/pages/order-detail/index?id=${e.currentTarget.dataset.id}` });
  }
});
