Component({
  properties: {
    group: { type: Object, value: {} }
  },
  methods: {
    onTapCard() {
      this.triggerEvent('tap', { group: this.data.group });
    }
  }
});
