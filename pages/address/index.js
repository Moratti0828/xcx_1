const { getAddressList, setAddressList } = require('../../utils/storage');

Page({
  data: {
    list: [],
    selectMode: false
  },

  onLoad(query) {
    this.setData({ selectMode: query.select === '1' });
  },

  onShow() {
    this.setData({ list: getAddressList() });
  },

  add() {
    wx.navigateTo({ url: '/pages/address-edit/index' });
  },

  edit(e) {
    wx.navigateTo({ url: `/pages/address-edit/index?idx=${e.currentTarget.dataset.idx}` });
  },

  remove(e) {
    const idx = Number(e.currentTarget.dataset.idx);
    const list = this.data.list.slice();
    list.splice(idx, 1);
    setAddressList(list);
    this.setData({ list });
  },

  select(e) {
    if (!this.data.selectMode) return;
    const idx = Number(e.currentTarget.dataset.idx);
    const list = this.data.list.map((item, index) => ({ ...item, isDefault: index === idx }));
    setAddressList(list);
    wx.navigateBack();
  }
});
