const { callFn } = require('../utils/request');

function createGroup(data) {
  return callFn('createGroup', data, { loading: true, loadingTitle: '创建拼团中' });
}

function joinGroup(data) {
  return callFn('joinGroup', data, { loading: true, loadingTitle: '参与拼团中' });
}

module.exports = {
  createGroup,
  joinGroup
};
