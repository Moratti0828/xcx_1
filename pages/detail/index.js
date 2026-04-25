const { getProductDetail } = require('../../services/productService');
const { createGroup } = require('../../services/groupService');
const { previewImages } = require('../../utils/util');
const { GROUP_EXPIRE_HOURS, GROUP_PEOPLE_OPTIONS } = require('../../utils/config');

Page({
  data: {
    id: '',
    loading: true,
    product: null,
    isVip: false,
    skuVisible: false,
    selectedSku: {},
    selectedSkuText: '默认规格',
    qty: 1,
    freightText: '0',
    shipFromText: '--',
    peopleOptions: GROUP_PEOPLE_OPTIONS
  },

  onLoad(query) {
    const id = query && query.id ? String(query.id) : '';
    const app = getApp();
    this.setData({ id, isVip: !!(app && app.globalData && app.globalData.isVip) });
    if (!id) {
      this.setData({ loading: false, product: null });
      wx.showToast({ title: '商品参数缺失', icon: 'none' });
      return;
    }
    this.loadDetail();
  },

  async loadDetail() {
    this.setData({ loading: true });
    try {
      const data = await getProductDetail(this.data.id);
      const rawProduct = data && data.product ? data.product : null;
      if (!rawProduct) {
        this.setData({
          product: null,
          loading: false,
          selectedSku: {},
          selectedSkuText: '默认规格',
          freightText: '0',
          shipFromText: '--'
        });
        return;
      }
      const product = this.normalizeProduct(rawProduct);
      const firstSku = product.skus[0] || {};
      this.setData({
        product,
        loading: false,
        selectedSku: firstSku,
        selectedSkuText: this.getSkuText(firstSku),
        qty: 1,
        freightText: String(product.freight),
        shipFromText: product.shipFrom
      });
    } catch (err) {
      this.setData({
        loading: false,
        product: null,
        selectedSku: {},
        selectedSkuText: '默认规格',
        freightText: '0',
        shipFromText: '--'
      });
      wx.showToast({ title: '加载失败，请重试', icon: 'none' });
    }
  },

  openSku() {
    if (!this.data.product) {
      wx.showToast({ title: '商品信息未加载', icon: 'none' });
      return;
    }
    this.setData({ skuVisible: true });
  },

  closeSku() {
    this.setData({ skuVisible: false });
  },

  onSkuConfirm(e) {
    const detail = (e && e.detail) || {};
    const selected = detail.selected && typeof detail.selected === 'object' ? detail.selected : {};
    let qty = Number(detail.qty);
    if (!Number.isFinite(qty) || qty <= 0) qty = 1;
    const stock = this.data.product ? Number(this.data.product.stock) : 0;
    if (Number.isFinite(stock) && stock > 0 && qty > stock) qty = stock;
    this.setData({
      selectedSku: selected,
      qty,
      selectedSkuText: this.getSkuText(selected),
      skuVisible: false
    });
  },

  previewReport(e) {
    const current = e && e.currentTarget && e.currentTarget.dataset ? e.currentTarget.dataset.url : '';
    const images = (this.data.product && this.data.product.traceability && this.data.product.traceability.reportImages) || [];
    if (!current || !Array.isArray(images) || !images.length) {
      wx.showToast({ title: '暂无可预览图片', icon: 'none' });
      return;
    }
    previewImages(current, images);
  },

  onAddCart() {
    wx.showToast({ title: '已加入购物车（占位）', icon: 'none' });
  },

  onBuyNow() {
    const product = this.data.product;
    if (!product) {
      wx.showToast({ title: '商品信息异常', icon: 'none' });
      return;
    }
    const productId = product._id || product.id;
    if (!productId) {
      wx.showToast({ title: '商品ID缺失', icon: 'none' });
      return;
    }
    const priceNum = Number(this.data.isVip ? product.vipPrice : product.price);
    const price = Number.isFinite(priceNum) && priceNum >= 0 ? priceNum : 0;
    const cover = product.cover || (Array.isArray(product.images) && product.images[0]) || '';

    const item = encodeURIComponent(JSON.stringify({
      productId,
      title: product.title || '未命名商品',
      cover,
      price,
      qty: this.data.qty,
      sku: this.data.selectedSku,
      skuText: this.data.selectedSkuText
    }));

    wx.navigateTo({
      url: `/pages/order-confirm/index?items=${item}`,
      fail: () => wx.showToast({ title: '跳转失败，请重试', icon: 'none' })
    });
  },

  async onCreateGroup() {
    const product = this.data.product;
    if (!product) {
      wx.showToast({ title: '商品信息异常', icon: 'none' });
      return;
    }
    const productId = product._id || product.id;
    if (!productId) {
      wx.showToast({ title: '商品ID缺失', icon: 'none' });
      return;
    }
    const peopleRequired = product.groupRule && product.groupRule.people ? product.groupRule.people : 2;
    try {
      const group = await createGroup({
        productId,
        peopleRequired,
        expireHours: GROUP_EXPIRE_HOURS
      });
      if (!group || !group.id) {
        wx.showToast({ title: '拼团创建失败', icon: 'none' });
        return;
      }
      wx.navigateTo({
        url: `/pages/group-detail/index?id=${group.id}`,
        fail: () => wx.showToast({ title: '页面跳转失败', icon: 'none' })
      });
    } catch (err) {
      wx.showToast({ title: '发起拼团失败，请重试', icon: 'none' });
    }
  },

  onJoinGroup() {
    wx.navigateTo({ url: '/pages/group-detail/index' });
  },

  normalizeProduct(product) {
    const traceability = product && product.traceability && typeof product.traceability === 'object' ? product.traceability : {};
    const reportImages = Array.isArray(traceability.reportImages) ? traceability.reportImages : [];
    const images = Array.isArray(product.images) && product.images.length
      ? product.images
      : (product.cover ? [product.cover] : []);
    const skus = Array.isArray(product.skus) ? product.skus : [];

    return {
      ...product,
      price: this.safeMoney(product.price),
      vipPrice: this.safeMoney(product.vipPrice),
      groupPrice: this.safeMoney(product.groupPrice),
      freight: this.safeMoney(product.freight),
      stock: Number.isFinite(Number(product.stock)) ? Number(product.stock) : 0,
      shipFrom: product.shipFrom || product.origin || '--',
      images,
      skus,
      traceability: {
        lab: traceability.lab || '--',
        date: traceability.date || '--',
        note: traceability.note || '暂无说明',
        reportImages
      }
    };
  },

  safeMoney(value) {
    const num = Number(value);
    return Number.isFinite(num) ? num : 0;
  },

  getSkuText(selectedSku) {
    if (!selectedSku || typeof selectedSku !== 'object') return '默认规格';
    if (selectedSku['规格']) return String(selectedSku['规格']);
    if (selectedSku.spec) return String(selectedSku.spec);
    const values = Object.values(selectedSku).filter(v => v !== '' && v !== null && v !== undefined);
    return values.length ? values.join(' / ') : '默认规格';
  }
});
