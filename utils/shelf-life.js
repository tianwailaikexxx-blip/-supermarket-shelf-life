/**
 * 保质期计算核心工具
 *
 * 到保日期 = 生产日期 + 保质期天数 - 1 天（生产当天算第一天）
 *
 * 特殊情况：
 * - 1~4 天：无转临日期，下架日期 = 到保日期
 * - 5 天：  转临日期 = 下架日期（= 到保 - 2）
 * - 6天及以上：正常计算
 *
 * 时间顺序：生产 → 转临 → 下架 → 到保
 */

const UNIT_TO_DAYS = {
  day: 1,
  month: 30,
  year: 365
};

function formatDate(date) {
  const y = date.getFullYear();
  const m = (date.getMonth() + 1).toString().padStart(2, '0');
  const d = date.getDate().toString().padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseDate(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function todayStr() {
  return formatDate(new Date());
}

function addDays(dateStr, days) {
  const d = parseDate(dateStr);
  return formatDate(new Date(d.getTime() + days * 24 * 60 * 60 * 1000));
}

function diffDays(dateStrA, dateStrB) {
  const a = parseDate(dateStrA);
  const b = parseDate(dateStrB);
  return Math.floor((b.getTime() - a.getTime()) / (24 * 60 * 60 * 1000));
}

/**
 * 临界天数档位表（仅 6 天及以上有效）
 *
 *   6 ~ 10 天 → 3 天
 *  11 ~ 15 天 → 4 天
 *  16 ~ 20 天 → 5 天
 *  21 ~ 25 天 → 6 天
 *  26 ~ 30 天 → 7 天
 *  31 ~ 32 天 → 9 天
 *  33 ~ 36 天 → 10 天
 *  37 ~ 40 天 → 11 天
 *  ...
 *  33天及以上：floor((天数 - 33) / 4) + 10
 */
function calcLinjieDays(shelfLifeDays) {
  if (shelfLifeDays <= 10) return 3;

  const brackets = [
    [11, 15, 4],
    [16, 20, 5],
    [21, 25, 6],
    [26, 30, 7],
    [31, 32, 9],
  ];

  for (const [min, max, days] of brackets) {
    if (shelfLifeDays >= min && shelfLifeDays <= max) return days;
  }

  return Math.floor((shelfLifeDays - 33) / 4) + 10;
}

/**
 * 计算全部日期
 */
function calcAll(prodDate, shelfLife, unit) {
  const totalDays = shelfLife * (UNIT_TO_DAYS[unit] || 1);

  // 到保日期 = 生产日期 + 保质期天数 - 1
  const expiryDate = addDays(prodDate, totalDays - 1);

  let zhuanlinDate = null;
  let xiajiaDate;
  let linjieDays = 0;
  let showZhuanlin = true;

  if (totalDays <= 4) {
    // 1-4天：无转临日期，下架 = 到保
    xiajiaDate = expiryDate;
    showZhuanlin = false;
  } else if (totalDays === 5) {
    // 5天：转临 = 下架（= 到保 - 2）
    xiajiaDate = addDays(expiryDate, -2);
    zhuanlinDate = xiajiaDate;
    linjieDays = 3;
    showZhuanlin = true;
  } else {
    // 6天及以上：正常计算
    linjieDays = calcLinjieDays(totalDays);
    zhuanlinDate = addDays(expiryDate, -linjieDays + 1);
    xiajiaDate = addDays(expiryDate, -2);
    showZhuanlin = true;
  }

  const today = todayStr();

  return {
    prodDate,
    shelfLife,
    shelfLifeUnit: unit,
    shelfLifeDays: totalDays,
    linjieDays,
    showZhuanlin,
    // 三个日期
    zhuanlinDate,
    xiajiaDate,
    expiryDate,
    // 距离各日期的剩余天数
    toZhuanlin: zhuanlinDate ? diffDays(today, zhuanlinDate) : null,
    toXiajia: diffDays(today, xiajiaDate),
    toExpiry: diffDays(today, expiryDate),
    today
  };
}

function getExpiryStatus(daysToExpiry, linjieDays) {
  if (daysToExpiry < 0) return { tag: '已过期', color: '#f44336', bg: '#fff5f5' };
  if (daysToExpiry <= linjieDays) return { tag: '临期', color: '#ff9800', bg: '#fff8f0' };
  return { tag: '正常', color: '#4CAF50', bg: '#f5fff5' };
}

module.exports = {
  formatDate,
  parseDate,
  todayStr,
  addDays,
  diffDays,
  calcLinjieDays,
  calcAll,
  getExpiryStatus,
  UNIT_TO_DAYS
};
