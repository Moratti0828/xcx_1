const { callFn } = require('../utils/request');

function createOrder(data) {
  return callFn('createOrder', data, { loading: true, loadingTitle: '提交订单中' });
}

function payUnifiedOrder(data) {
  return callFn('payUnifiedOrder', data, { loading: true, loadingTitle: '拉起支付中' });
}

function getOrders(data) {
  return callFn('getOrders', data);
}

module.exports = {
  createOrder,
  payUnifiedOrder,
  getOrders
};
