const { callFn } = require('../utils/request');

function initUser() {
  return callFn('getHomeData', { action: 'initUser' });
}

module.exports = {
  initUser
};
