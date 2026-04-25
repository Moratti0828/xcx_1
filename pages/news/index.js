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
   
      const res = await getHomeData({ skip: 0, limit: 1 });
      const backendLinks = res.data?.links || [];

     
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

     
      const allLinks = customLinks;

      this.setData({
        list: allLinks,
        loading: false
      })
    } catch (err) {
      this.setData({ loading: false })
    }
  },
  
  goLink(e) {
    const url = e.currentTarget.dataset.url
    wx.navigateTo({
      url: `/pages/webview/webview?url=${encodeURIComponent(url)}`
    })
  }

})