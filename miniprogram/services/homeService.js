const { callFn } = require('../utils/request');

function getHomeData(params = {}) {
  return callFn('getHomeData', params);
}

module.exports = {
  getHomeData
};
