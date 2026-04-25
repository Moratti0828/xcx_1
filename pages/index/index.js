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
      const customLinks = [
        {
          url: "https://v.douyin.com/Q09ObEOJCTM/",
          title: "新华社消息 | 2026年中央一号文件发布",
          source: "新华社",
          publishAt: "2026-09-29",
          cover: ""
        },
        {
          url: "https://v.douyin.com/qpBlx_T0BWM/",
          title: "近年来，随着乡村振兴战略深入推进",
          source: "中国新闻网",
          publishAt: "2026-10-08",
          cover: ""
        },
        {
          url: "https://v.douyin.com/LYtjQlD8pp4/",
          title: "云南“十五五”规划，农业重点变化",
          source: "见川云南",
          publishAt: "2026-03-04",
          cover: ""
        },
        {
          url: "https://www.people.com.cn/",
          title: "科技让“会种地”变成“慧种地”！",
          source: "人民网",
          publishAt: "2026-04-25",
          cover: ""
        },
        {
          url: "https://www.zgny.gov.cn/",
          title: "农业农村部官网 | 最新农业政策资讯",
          source: "农业农村部",
          publishAt: "2026-04-25",
          cover: ""
        }
      ];
      let recommendProducts = data.recommendProducts || [];

recommendProducts = recommendProducts.slice(2);
      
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
        links: customLinks,
      


recommendProducts: recommendProducts,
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
      let list = (data.recommendProducts || []).filter(Boolean);
list = list.filter((item, index) => index !== 0 && index !== 1);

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
