const { joinGroup } = require('../../services/groupService');

Page({
  data: {
    id: '',
    loading: true,
    group: null,
    product: null,
    emptySlots: []
  },


  onLoad(query) {
    this.setData({ id: query.id || '' });
    this.loadGroup();
  },

  onShow() {
    if (this.data.id) this.loadGroup();
  },

  async loadGroup() {
    if (!this.data.id) {
      this.setData({ loading: false, group: null });
      return;
    }

    this.setData({ loading: true });
    try {
      const db = wx.cloud.database();
      const groupRes = await db.collection('groups').doc(this.data.id).get();
      const group = groupRes.data;
      if (group && group.status === 'ongoing' && Date.now() > Number(group.expireAt)) {
        await db.collection('groups').doc(group._id).update({ data: { status: 'failed' } });
        group.status = 'failed';
      }
      let product = null;
      if (group && group.productId) {
        const productRes = await db.collection('products').doc(group.productId).get();
        product = productRes.data;
      }
      const left = Math.max(0, Number(group.peopleRequired || 0) - Number(group.peopleJoined || 0));
      this.setData({ loading: false, group, product, emptySlots: Array.from({ length: left }, (_, i) => i) });

    } catch (err) {
      this.setData({ loading: false, group: null });
    }
  },

  async handleJoin() {
    if (!this.data.group || this.data.group.status !== 'ongoing') return;
    try {
      await joinGroup({ groupId: this.data.group._id });
      wx.showToast({ title: '参团成功', icon: 'success' });
      this.loadGroup();
    } catch (err) {}
  },

  onShareAppMessage() {
    const group = this.data.group || {};
    const title = this.data.product ? `快来一起拼 ${this.data.product.title}` : '邀请你参与拼团';
    return {
      title,
      path: `/pages/group-detail/index?id=${group._id || ''}`
    };
  }
});
