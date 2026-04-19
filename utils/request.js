function toastError(msg = '网络繁忙，请稍后重试') {
  wx.showToast({
    title: msg,
    icon: 'none'
  });
}

function callFn(name, data = {}, options = {}) {
  const { loading = false, loadingTitle = '加载中' } = options;
  if (loading) {
    wx.showLoading({
      title: loadingTitle,
      mask: true
    });
  }

  return wx.cloud
    .callFunction({
      name,
      data
    })
    .then((res) => {
      const result = res.result || {};
      if (result.code !== 0) {
        const msg = result.message || '服务暂不可用';
        toastError(msg);
        const err = new Error(msg);
        err.result = result;
        throw err;
      }
      return result.data;
    })
    .catch((err) => {
      console.error(`[cloudfn:${name}]`, {
        message: err && err.message ? err.message : err,
        data: JSON.stringify(data || {})
      });
      if (!err || !err.message) {
        toastError();
      }
      throw err;
    })
    .finally(() => {
      if (loading) wx.hideLoading();
    });
}

module.exports = {
  callFn
};
