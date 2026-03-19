export const STATUS_CONFIG = {
  pending: {
    label: '新訂單',
    color: 'danger',
    next: 'preparing',
    btnText: '開始製作',
  },
  preparing: {
    label: '製作中',
    color: 'primary',
    next: 'finished',
    btnText: '完成出餐',
  },
  finished: { label: '已完成', color: 'success', next: null, btnText: null },
  cancelled: {
    label: '已取消',
    color: 'secondary',
    next: null,
    btnText: null,
  },
};
