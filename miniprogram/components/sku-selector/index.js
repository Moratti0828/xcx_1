Component({
  properties: {
    visible: { type: Boolean, value: false },
    product: { type: Object, value: {} }
  },
  data: {
    selected: {},
    qty: 1
  },
  methods: {
    close() {
      this.triggerEvent('close');
    },
    stop() {},
    selectSpec(e) {
      const { name, option } = e.currentTarget.dataset;
      this.setData({ [`selected.${name}`]: option });
    },
    step(e) {
      const delta = Number(e.currentTarget.dataset.delta || 0);
      const next = Math.max(1, this.data.qty + delta);
      this.setData({ qty: next });
    },
    confirm() {
      this.triggerEvent('confirm', {
        selected: this.data.selected,
        qty: this.data.qty
      });
      this.close();
    }
  }
});
