const { VIP_THRESHOLD } = require('./utils/config');

App({
  globalData: {
    envId: 'cloud1-7g4vim916e87b755',
    openid: '',
    userInfo: null,
    isVip: false,
    orderCount: 0,
    hotKeywords: ['苹果', '菌菇', '山茶油', '有机大米', '拼团礼盒']
  },

  onLaunch() {
    if (!wx.cloud) {
      console.error('请使用 2.2.3 或以上基础库以使用云能力');
      return;
    }

    wx.cloud.init({
      env: this.globalData.envId,
      traceUser: true
    });

    this.bootstrapUser();
  },

  async bootstrapUser() {
    const cachedProfile = wx.getStorageSync('profile') || null;
    if (cachedProfile) {
      this.globalData.userInfo = cachedProfile.userInfo || null;
      this.globalData.orderCount = Number(cachedProfile.orderCount || 0);
      this.globalData.isVip = this.globalData.orderCount >= VIP_THRESHOLD;
    }

    try {
      const { result } = await wx.cloud.callFunction({
        name: 'getHomeData',
        data: { action: 'initUser' }
      });
      if (result && result.code === 0 && result.data && result.data.user) {
        const user = result.data.user;
        this.globalData.openid = user.openid || '';
        this.globalData.orderCount = Number(user.orderCount || 0);
        this.globalData.isVip = !!user.isVip;
        wx.setStorageSync('profile', {
          userInfo: this.globalData.userInfo,
          orderCount: this.globalData.orderCount
        });
      }
    } catch (err) {
      console.warn('用户初始化使用本地缓存兜底', err && err.message ? err.message : err);
    }
  }
});
