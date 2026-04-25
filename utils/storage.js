const { STORAGE_KEYS } = require('./config');

function getSearchHistory() {
  return wx.getStorageSync(STORAGE_KEYS.SEARCH_HISTORY) || [];
}

function setSearchHistory(list) {
  wx.setStorageSync(STORAGE_KEYS.SEARCH_HISTORY, list.slice(0, 10));
}

function addSearchHistory(keyword) {
  const text = String(keyword || '').trim();
  if (!text) return getSearchHistory();
  const list = getSearchHistory().filter((item) => item !== text);
  list.unshift(text);
  setSearchHistory(list);
  return list.slice(0, 10);
}

function clearSearchHistory() {
  wx.removeStorageSync(STORAGE_KEYS.SEARCH_HISTORY);
}

function getAddressList() {
  return wx.getStorageSync(STORAGE_KEYS.ADDRESS_LIST) || [];
}

function setAddressList(list) {
  wx.setStorageSync(STORAGE_KEYS.ADDRESS_LIST, list || []);
}

module.exports = {
  getSearchHistory,
  addSearchHistory,
  clearSearchHistory,
  getAddressList,
  setAddressList
};
