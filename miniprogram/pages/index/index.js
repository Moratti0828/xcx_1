const { getHomeData } = require('../../services/homeService');
const { addSearchHistory } = require('../../utils/storage');
const { PAGE_SIZE } = require('../../utils/config');

Page({
  data: {
    loading: true,
    error: false,
    keyword: '',
    hotKeywords: [],
    banners: [],
    categories: [],
    groups: [],
    vipProducts: [],
    links: [],
    recommendProducts: [],
    recommendSkip: 0,
    hasMore: true,
    isVip: false
  },

  onLoad() {
    this.loadHome(true);
  },

  onPullDownRefresh() {
    this.loadHome(true).finally(() => wx.stopPullDownRefresh());
  },

  onReachBottom() {
    if (this.data.hasMore && !this.data.loadingMore) {
      this.loadMore();
    }
  },

  async loadHome(reset = false) {
    this.setData({ loading: reset, error: false });
    try {
      const data = await getHomeData({ skip: 0, limit: PAGE_SIZE });
      const app = getApp();
      const categoryIcons = [
        '/assets/CodeBubbyAssets/1_2/157.svg',
        '/assets/CodeBubbyAssets/1_2/158.svg',
        '/assets/CodeBubbyAssets/1_2/159.svg',
        '/assets/CodeBubbyAssets/1_2/160.svg',
        '/assets/CodeBubbyAssets/1_2/161.svg'
      ];
      const categories = (data.categories || []).map((item, idx) => ({
        ...item,
        iconPath: categoryIcons[idx % categoryIcons.length]
      }));

      this.setData({
        loading: false,
        hotKeywords: app.globalData.hotKeywords,
        banners: data.banners || [],
        categories,
        groups: data.groups || [],

        vipProducts: data.vipProducts || [],
        links: data.links || [],
        recommendProducts: data.recommendProducts || [],
        recommendSkip: (data.recommendProducts || []).length,
        hasMore: !!data.hasMore,
        isVip: !!(data.user && data.user.isVip)
      });
      app.globalData.isVip = !!(data.user && data.user.isVip);
      app.globalData.orderCount = data.user ? Number(data.user.orderCount || 0) : 0;
    } catch (err) {
      this.setData({ loading: false, error: true });
    }
  },

  async loadMore() {
    this.setData({ loadingMore: true });
    try {
      const data = await getHomeData({ skip: this.data.recommendSkip, limit: PAGE_SIZE });
      const list = (data.recommendProducts || []).filter(Boolean);
      this.setData({
        recommendProducts: this.data.recommendProducts.concat(list),
        recommendSkip: this.data.recommendSkip + list.length,
        hasMore: !!data.hasMore,
        loadingMore: false
      });
    } catch (err) {
      this.setData({ loadingMore: false });
    }
  },

  onInput(e) {
    this.setData({ keyword: e.detail.value });
  },

  onClear() {
    this.setData({ keyword: '' });
  },

  onSearch() {
    const keyword = String(this.data.keyword || '').trim();
    if (keyword) addSearchHistory(keyword);
    wx.navigateTo({
      url: `/pages/search/index?keyword=${encodeURIComponent(keyword)}`
    });
  },

  onTapHot(e) {
    const keyword = e.currentTarget.dataset.keyword;
    addSearchHistory(keyword);
    wx.navigateTo({
      url: `/pages/search/index?keyword=${encodeURIComponent(keyword)}`
    });
  },

  onTapCategory(e) {
    const categoryId = e.currentTarget.dataset.id || '';
    wx.setStorageSync('list_category_preset', categoryId);
    wx.switchTab({
      url: '/pages/list/index'
    });
  },

  onTapProduct(e) {
    const product = e.detail.product || {};
    if (!product._id && !product.id) return;
    wx.navigateTo({
      url: `/pages/detail/index?id=${product._id || product.id}`
    });
  },

  onTapGroup(e) {
    const group = e.detail.group || {};
    if (!group._id) return;
    wx.navigateTo({
      url: `/pages/group-detail/index?id=${group._id}`
    });
  },

  onTapLink(e) {
    const url = e.currentTarget.dataset.url;
    const title = e.currentTarget.dataset.title;
    wx.navigateTo({
      url: `/pages/webview/index?url=${encodeURIComponent(url)}&title=${encodeURIComponent(title || '')}`
    });
  }
});
