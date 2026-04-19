function pad(n) {
  return String(n).padStart(2, '0');
}

Component({
  properties: {
    expireAt: {
      type: Number,
      value: 0,
      observer(val) {
        const num = Number(val);
        const parsed = Number.isFinite(num) ? num : 0;
        this.setData({ expireAt: parsed });
        this.start();
      }
    }
  },
  data: {
    text: '00:00:00',
    ended: false
  },
  lifetimes: {
    attached() {
      this.start();
    },
    detached() {
      this.stop();
    }
  },
  methods: {
    start() {
      this.stop();
      this.tick();
      this.timer = setInterval(() => this.tick(), 1000);
    },
    stop() {
      if (this.timer) {
        clearInterval(this.timer);
        this.timer = null;
      }
    },
    tick() {
      const remain = Math.max(0, Number(this.data.expireAt || 0) - Date.now());
      const sec = Math.floor(remain / 1000);
      const h = pad(Math.floor(sec / 3600));
      const m = pad(Math.floor((sec % 3600) / 60));
      const s = pad(sec % 60);
      const ended = remain <= 0;
      this.setData({ text: `${h}:${m}:${s}`, ended });
      if (ended) {
        this.stop();
        this.triggerEvent('end');
      }
    }
  }
});
