const { searchProducts } = require('../../services/productService');
const { getSearchHistory, addSearchHistory, clearSearchHistory } = require('../../utils/storage');

Page({
  data: {
    keyword: '',
    list: [],
    loading: false,
    hasSearched: false,
    history: [],
    isVip: false,
    hotWords: ['苹果', '菌菇', '礼盒', '山茶油', '包邮']
  },


  onLoad(query) {
    const keyword = decodeURIComponent(query.keyword || '');
    this.setData({
      keyword,
      history: getSearchHistory(),
      isVip: !!getApp().globalData.isVip
    });
    if (keyword) this.doSearch();
  },


  onInput(e) {
    this.setData({ keyword: e.detail.value });
  },

  onClear() {
    this.setData({ keyword: '', list: [], hasSearched: false });
  },

  onConfirm() {
    this.doSearch();
  },

  onTapHistory(e) {
    this.setData({ keyword: e.currentTarget.dataset.keyword }, () => this.doSearch());
  },

  onTapHot(e) {
    this.setData({ keyword: e.currentTarget.dataset.keyword }, () => this.doSearch());
  },

  onClearHistory() {
    clearSearchHistory();
    this.setData({ history: [] });
  },

  async doSearch() {
    const keyword = String(this.data.keyword || '').trim();
    if (!keyword) return;
    this.setData({ loading: true, hasSearched: true });
    addSearchHistory(keyword);
    this.setData({ history: getSearchHistory() });
    try {
      const data = await searchProducts({ keyword, page: 1, pageSize: 20 });
      this.setData({ list: data.list || [], loading: false });
    } catch (err) {
      this.setData({ loading: false, list: [] });
    }
  },

  onTapProduct(e) {
    const product = e.detail.product || {};
    if (!product._id && !product.id) return;
    wx.navigateTo({
      url: `/pages/detail/index?id=${product._id || product.id}`
    });
  }
});
