Page({
  data: {
    url: '',
    title: ''
  },

  onLoad(query) {
    const url = decodeURIComponent(query.url || '');
    const title = decodeURIComponent(query.title || '资讯详情');
    wx.setNavigationBarTitle({ title });

    this.setData({
      title,
      url: url || 'https://example.com/redirect-page'
    });
  }
});
