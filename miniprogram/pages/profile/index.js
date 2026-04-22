const { VIP_THRESHOLD } = require('../../utils/config');

Page({
  data: {
    userInfo: null,
    isVip: false,
    orderCount: 0,
    vipThreshold: VIP_THRESHOLD,
    actions: [
      { title: '收货地址管理', path: '/pages/address/index' },
      { title: '公益资讯', path: '/pages/news/index' }
    ]
  },

  onShow() {
    const app = getApp();
    this.setData({
      userInfo: app.globalData.userInfo || {
        nickName: '微信用户',
        avatarUrl: 'https://dummyimage.com/120x120/e8f5e9/52c41a&text=U'
      },
      isVip: !!app.globalData.isVip,
      orderCount: Number(app.globalData.orderCount || 0)
    });
  },

  goOrders(e) {
    const status = e.currentTarget.dataset.status || 'all';
    wx.switchTab({ url: '/pages/orders/index' });
    wx.setStorageSync('order_status_tab', status);
  },

  goPage(e) {
    wx.navigateTo({ url: e.currentTarget.dataset.path });
  },

  contactService() {
    wx.showToast({ title: '客服功能占位', icon: 'none' });
  }
});
