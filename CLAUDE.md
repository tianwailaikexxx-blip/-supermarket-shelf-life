# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概述

微信小程序"超市保质期计算器"——输入生产日期和保质期，自动计算转临日期、下架日期、到保日期。单页应用，纯前端无后端。

## 开发命令

- **预览/调试**：微信开发者工具打开项目根目录，AppID 为 `wxce4e0ac9c9da2e66`
- **上传**：开发者工具右上角「上传」，版本号递增
- **本地验证计算逻辑**：`node -e "const sl = require('./utils/shelf-life.js'); console.log(sl.calcAll('2026-05-01', 90, 'day'));"`

## 架构

```
app.js          # 空壳 App({})，无全局状态
utils/shelf-life.js  # 纯函数计算引擎，无副作用，可独立测试
pages/index/    # 唯一页面：输入区 + 结果展示区 + 广告占位
```

## 核心计算规则（utils/shelf-life.js）

### 到保日期
`到保 = 生产日期 + 保质期天数 - 1`（生产当天算第 1 天）

### 临界天数（`calcLinjieDays`）——阶梯档位表

| 保质期 | 临界天数 |
|--------|----------|
| 1-5 天 | 不适用（见下方特殊情况） |
| 6-10 天 | 3 天 |
| 11-15 天 | 4 天 |
| 16-20 天 | 5 天 |
| 21-25 天 | 6 天 |
| 26-30 天 | 7 天 |
| 31-32 天 | 9 天 |
| 33 天及以上 | `floor((天数 - 33) / 4) + 10` |

### 特殊情况（`calcAll` 中处理）

- **1-4 天**：无转临日期（`showZhuanlin: false`），下架日期 = 到保日期
- **5 天**：转临日期 = 下架日期 = 到保 - 2，临界天数 = 3
- **6 天及以上**：转临 = 到保 - 临界天数 + 1，下架 = 到保 - 2

### 状态判断（`getExpiryStatus`）
- `daysToExpiry < 0` → 已过期（红色）
- `daysToExpiry <= linjieDays` → 临期（橙色）
- 其他 → 正常（绿色）

## 关键约定

- 月份按 30 天、年份按 365 天近似换算（`UNIT_TO_DAYS`）
- 日期格式统一 `YYYY-MM-DD`，使用本地时区
- 使用微信小程序 `rpx` 响应式单位
- 快捷按钮单位属性通过 `data-unit` 传递，用 `currentTarget.dataset` 读取
