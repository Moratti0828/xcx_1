const { getHomeData } = require('../../services/homeService');

Page({
  data: {
    loading: true,
    list: []
  },

  onLoad() {
    this.loadData();
  },

  async loadData() {
    this.setData({ loading: true });
    try {
      const data = await getHomeData({ skip: 0, limit: 1 });
      this.setData({ list: data.links || [], loading: false });
    } catch (err) {
      this.setData({ loading: false, list: [] });
    }
  },

  goLink(e) {
    const url = e.currentTarget.dataset.url;
    const title = e.currentTarget.dataset.title;
    wx.navigateTo({ url: `/pages/webview/index?url=${encodeURIComponent(url)}&title=${encodeURIComponent(title || '')}` });
  }
});
