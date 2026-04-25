function pad(num) {
  return String(num).padStart(2, '0');
}

function formatPrice(price) {
  const value = Number(price || 0);
  return value.toFixed(2);
}

function formatDate(ts) {
  const date = new Date(ts);
  if (Number.isNaN(date.getTime())) return '';
  const y = date.getFullYear();
  const m = pad(date.getMonth() + 1);
  const d = pad(date.getDate());
  const hh = pad(date.getHours());
  const mm = pad(date.getMinutes());
  return `${y}-${m}-${d} ${hh}:${mm}`;
}

function getRemainTime(expireAt) {
  const remain = Math.max(0, Number(expireAt || 0) - Date.now());
  const totalSec = Math.floor(remain / 1000);
  const hour = pad(Math.floor(totalSec / 3600));
  const minute = pad(Math.floor((totalSec % 3600) / 60));
  const second = pad(totalSec % 60);
  return {
    remain,
    text: `${hour}:${minute}:${second}`
  };
}

function debounce(fn, wait = 350) {
  let timer = null;
  return function debounced(...args) {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      fn.apply(this, args);
    }, wait);
  };
}

function previewImages(current, urls = []) {
  if (!urls.length) return;
  wx.previewImage({
    current,
    urls
  });
}

module.exports = {
  formatPrice,
  formatDate,
  getRemainTime,
  debounce,
  previewImages
};
