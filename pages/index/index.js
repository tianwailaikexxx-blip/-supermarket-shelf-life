// pages/index/index.js
const sl = require('../../utils/shelf-life');

Page({
  data: {
    prodDate: sl.todayStr(),
    today: sl.todayStr(),
    shelfLife: '',
    unit: 'day',
    result: null,
    ratios: null,
    statusInfo: null
  },

  onDateChange(e) {
    this.setData({ prodDate: e.detail.value });
  },

  onShelfLifeInput(e) {
    this.setData({ shelfLife: e.detail.value });
  },

  onUnitChange(e) {
    this.setData({ unit: e.currentTarget.dataset.unit });
  },

  // 快捷选择保质期
  onQuick(e) {
    const days = Number(e.currentTarget.dataset.days);
    const unit = e.currentTarget.dataset.unit || 'day';
    this.setData({ shelfLife: String(days), unit });
    this.doCalculate(days, unit);
  },

  onCalculate() {
    const { shelfLife, unit } = this.data;
    if (!shelfLife || Number(shelfLife) <= 0) {
      wx.showToast({ title: '请输入有效保质期', icon: 'none' });
      return;
    }
    this.doCalculate(Number(shelfLife), unit);
  },

  doCalculate(shelfLife, unit) {
    const { prodDate } = this.data;
    const result = sl.calcAll(prodDate, shelfLife, unit);
    const statusInfo = sl.getExpiryStatus(result.toExpiry, result.linjieDays);

    this.setData({ result, statusInfo, shelfLife: String(shelfLife), unit });
  }
});
