const { searchProducts } = require('../../services/productService');
const { PAGE_SIZE } = require('../../utils/config');

Page({
  data: {
    loading: true,
    list: [],
    categories: [],
    categoryId: '',
    sort: 'default',
    origin: '',
    freeShipping: false,
    page: 1,
    hasMore: true,
    isVip: false,
    sortTabs: [
      { label: '综合', value: 'default' },
      { label: '价格↑', value: 'priceAsc' },
      { label: '价格↓', value: 'priceDesc' },
      { label: '销量', value: 'soldDesc' }
    ]
  },

  onLoad() {
    const app = getApp();
    this.setData({ isVip: !!app.globalData.isVip });
    this.loadList(true);
  },

  onShow() {
    const presetCategoryId = wx.getStorageSync('list_category_preset');
    if (presetCategoryId !== '' && presetCategoryId !== undefined && presetCategoryId !== null) {
      wx.removeStorageSync('list_category_preset');
      if (presetCategoryId !== this.data.categoryId) {
        this.setData({ categoryId: presetCategoryId }, () => this.loadList(true));
      }
    }
  },

  onPullDownRefresh() {
    this.loadList(true).finally(() => wx.stopPullDownRefresh());
  },

  onReachBottom() {
    if (this.data.hasMore && !this.data.loadingMore) {
      this.loadList(false);
    }
  },

  async loadList(reset = false) {
    const nextPage = reset ? 1 : this.data.page + 1;
    this.setData({ loading: reset, loadingMore: !reset });
    try {
      const data = await searchProducts({
        page: nextPage,
        pageSize: PAGE_SIZE,
        categoryId: this.data.categoryId,
        sort: this.data.sort,
        origin: this.data.origin,
        freeShipping: this.data.freeShipping
      });
      let newList = data.list || [];
newList = newList.slice(2);
let validCates = (data.categories || []).filter(cate => {
  const name = cate.name;
  return (name.includes("水果") || name.includes("菌菇") || name.includes("礼盒")) && name !== "全部";
});

      this.setData({
        loading: false,
        loadingMore: false,
        categories: validCates,
        list: reset ? newList : this.data.list.concat(newList),
        page: nextPage,
        hasMore: !!data.hasMore
      });
    } catch (err) {
      this.setData({ loading: false, loadingMore: false });
    }
  },

  selectCategory(e) {
    const id = e.currentTarget.dataset.id || '';
    this.setData({ categoryId: id }, () => this.loadList(true));
  },

  selectSort(e) {
    const sort = e.currentTarget.dataset.sort;
    this.setData({ sort }, () => this.loadList(true));
  },

  toggleFilter(e) {
    const key = e.currentTarget.dataset.key;
    if (key === 'freeShipping') {
      this.setData({ freeShipping: !this.data.freeShipping }, () => this.loadList(true));
      return;
    }
    if (key === 'origin') {
      const origin = this.data.origin ? '' : '陕西|宁夏|黑龙江|湖南';
      this.setData({ origin }, () => this.loadList(true));
    }
  },

  onTapProduct(e) {
    const product = e.detail.product || {};
    if (!product._id && !product.id) return;
    wx.navigateTo({ url: `/pages/detail/index?id=${product._id || product.id}` });
  }
});
