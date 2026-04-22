Component({
  properties: {
    title: { type: String, value: '暂无数据' },
    desc: { type: String, value: '去看看其他内容吧' },
    buttonText: { type: String, value: '' }
  },
  methods: {
    onRetry() {
      this.triggerEvent('retry');
    }
  }
});
