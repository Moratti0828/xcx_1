Component({
  properties: {
    type: { type: String, value: 'list' },
    count: { type: Number, value: 4 }
  },
  data: {
    arr: []
  },
  observers: {
    count(val) {
      this.setData({ arr: Array.from({ length: val }, (_, i) => i) });
    }
  },
  lifetimes: {
    attached() {
      this.setData({ arr: Array.from({ length: this.data.count }, (_, i) => i) });
    }
  }
});
