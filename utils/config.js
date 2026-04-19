const VIP_THRESHOLD = 3;
const GROUP_EXPIRE_HOURS = 24;
const GROUP_PEOPLE_OPTIONS = [2, 3, 5];
const PAGE_SIZE = 10;

const ORDER_STATUS = {
  ALL: 'all',
  PENDING: 'pending',
  PAID: 'paid',
  CANCELED: 'canceled'
};

const PAY_STATUS = {
  UNPAID: 'unpaid',
  PAID: 'paid',
  CANCELED: 'canceled'
};

const STORAGE_KEYS = {
  SEARCH_HISTORY: 'search_history',
  PROFILE: 'profile',
  ADDRESS_LIST: 'address_list'
};

module.exports = {
  VIP_THRESHOLD,
  GROUP_EXPIRE_HOURS,
  GROUP_PEOPLE_OPTIONS,
  PAGE_SIZE,
  ORDER_STATUS,
  PAY_STATUS,
  STORAGE_KEYS
};
