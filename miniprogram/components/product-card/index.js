Component({
  properties: {
    product: { type: Object, value: {} },
    isVip: { type: Boolean, value: false },
    mode: { type: String, value: 'grid' }
  },
  methods: {
    onTapCard() {
      this.triggerEvent('tap', { product: this.data.product });
    },
    onTapGroup(e) {
      e.stopPropagation();
      this.triggerEvent('group', { product: this.data.product });
    }
  }
});
