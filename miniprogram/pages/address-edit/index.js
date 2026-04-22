const { getAddressList, setAddressList } = require('../../utils/storage');

Page({
  data: {
    idx: -1,
    form: {
      name: '',
      mobile: '',
      province: '',
      city: '',
      district: '',
      detail: '',
      isDefault: false
    }
  },

  onLoad(query) {
    const idx = Number(query.idx || -1);
    if (idx >= 0) {
      const list = getAddressList();
      if (list[idx]) this.setData({ idx, form: list[idx] });
    }
  },

  onInput(e) {
    const key = e.currentTarget.dataset.key;
    this.setData({ [`form.${key}`]: e.detail.value });
  },

  onDefaultChange(e) {
    this.setData({ 'form.isDefault': !!e.detail.value.length });
  },

  save() {
    const form = this.data.form;
    if (!form.name || !form.mobile || !form.detail) {
      wx.showToast({ title: '请补全地址信息', icon: 'none' });
      return;
    }
    const list = getAddressList();
    if (form.isDefault) {
      list.forEach((item) => {
        item.isDefault = false;
      });
    }
    if (this.data.idx >= 0) list[this.data.idx] = form;
    else list.push(form);
    if (!list.some((item) => item.isDefault) && list[0]) list[0].isDefault = true;
    setAddressList(list);
    wx.navigateBack();
  }
});
