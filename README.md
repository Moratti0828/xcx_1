# 田间优选（WeChat Mini Program）

一个基于微信小程序 + 腾讯云开发（CloudBase）的助农电商拼团项目，支持商品浏览、搜索、拼团、下单、支付（Mock）与订单管理等完整业务链路。

---

## 目录

- [项目名称](#项目名称)
- [简要描述](#简要描述)
- [主要功能](#主要功能)
- [技术栈](#技术栈)
- [安装指南](#安装指南)
- [使用说明](#使用说明)
- [小程序调试与运行流程（详细）](#小程序调试与运行流程详细)
- [编译错误与前端问题修复记录（本次）](#编译错误与前端问题修复记录本次)
- [配置选项](#配置选项)
- [代码示例](#代码示例)
- [截图说明](#截图说明)
- [常见问题解答（FAQ）](#常见问题解答faq)
- [贡献指南](#贡献指南)
- [许可证信息](#许可证信息)
- [联系方式](#联系方式)

---

## 项目名称

**田间优选（tianjian-youxuan）**

---

## 简要描述

本项目面向农产品拼团电商场景，采用前后端一体化云开发架构：

- 前端：微信小程序
- 后端：CloudBase 云函数 + 文档数据库
- 数据：商品、分类、拼团、订单、用户、轮播图、资讯链接

已完成云端部署与核心流程联调验证，可直接用于开发、演示和二次扩展。

---

## 主要功能

### 1) 首页聚合
- 轮播图、分类导航
- 进行中的拼团列表
- 助农资讯链接
- 推荐商品 / 会员专区商品

### 2) 商品能力
- 关键词搜索
- 分类筛选、产地筛选、包邮筛选
- 排序（价格升/降序、销量）
- 商品详情查询

### 3) 拼团能力
- 发起拼团（`createGroup`）
- 参与拼团（`joinGroup`）
- 团状态流转（`ongoing` / `success` / `failed`）

### 4) 交易能力
- 创建订单（库存校验、销量回写、金额计算）
- 统一下单（当前为 Mock 支付）
- 订单列表/详情查询

### 5) 用户能力
- 首次进入自动初始化用户
- 订单数累计 + VIP 状态更新（阈值：3 单）

### 6) 初始化能力
- 一键初始化分类、商品、轮播、资讯测试数据（`initData`）

---

## 技术栈

### 客户端
- 微信小程序原生框架（`app.js` / `pages` / `components`）
- JavaScript（CommonJS）
- WXSS / WXML

### 云端
- 腾讯云开发 CloudBase
- 云函数运行时：`Nodejs18.15`
- 云数据库：CloudBase NoSQL
- 云函数 SDK：`wx-server-sdk`

### 工程与工具
- 微信开发者工具（`project.config.json`）
- CloudBase 集成部署工具（已完成函数部署与数据库初始化）

---

## 安装指南

### 环境要求

1. 安装微信开发者工具
2. 拥有可用的 CloudBase 环境
3. Node.js 16+（推荐 18+，用于本地依赖安装/语法检查）

### 步骤 1：获取代码

```bash
git clone <your-repo-url>
cd xiao_cheng_xu
```

### 步骤 2：安装云函数依赖

项目包含多个云函数目录（`cloudfunctions/*`），每个函数独立 `package.json`。

Windows PowerShell 示例：

```powershell
Get-ChildItem .\cloudfunctions -Directory | ForEach-Object {
  if (Test-Path (Join-Path $_.FullName 'package.json')) {
    npm --prefix $_.FullName install
  }
}
```

### 步骤 3：配置 CloudBase 环境

确认 `app.js` 中环境 ID 正确：

```js
globalData: {
  envId: '
  '
}
```

### 步骤 4：导入微信开发者工具

- 打开微信开发者工具
- 选择“导入项目”
- 目录选择当前项目根目录
- `AppID` 使用项目配置中的值或你的测试号

### 步骤 5：上传/部署云函数

在微信开发者工具“云开发”面板或 CloudBase 工具中，部署以下函数：

- `getHomeData`
- `search`
- `createGroup`
- `joinGroup`
- `createOrder`
- `payUnifiedOrder`
- `getOrders`
- `initData`

### 步骤 6：初始化数据库（首次）

调用 `initData` 云函数写入基础测试数据。

---

## 使用说明

### 本地调试（小程序）

1. 在微信开发者工具中编译项目
2. 进入首页，确认轮播/分类数据可加载
3. 搜索商品（如“苹果”）
4. 下单并触发支付（当前是 Mock 支付流程）
5. 在“订单”页面查看状态变化

### 生产发布建议

1. 将 `payUnifiedOrder` 的 Mock 逻辑替换为真实微信支付签名与回调处理
2. 完善鉴权和数据库安全规则（最小权限）
3. 增加支付、库存、订单状态变更的审计日志
4. 在真机 + 多账号下完成回归测试

---

## 小程序调试与运行流程（详细）

### 1) 环境配置检查（必做）

1. 检查 `app.js` 中 `envId` 是否指向正确环境
2. 检查 `project.config.json`：
   - `compileType` 必须为 `miniprogram`
   - `cloudfunctionRoot` 必须为 `cloudfunctions/`
3. 在 CloudBase 控制台确认环境状态为 `NORMAL`

### 2) 编译前准备

1. 执行云函数依赖安装：

```powershell
Get-ChildItem .\cloudfunctions -Directory | ForEach-Object {
  if (Test-Path (Join-Path $_.FullName 'package.json')) {
    npm --prefix $_.FullName install
  }
}
```

2. （可选）执行云函数语法检查：

```powershell
Get-ChildItem .\cloudfunctions -Directory | ForEach-Object {
  $entry = Join-Path $_.FullName 'index.js'
  if (Test-Path $entry) { node --check $entry }
}
```

### 3) 微信开发者工具运行步骤

1. 导入项目并编译
2. 打开“云开发”面板，确认当前环境为 `cloud1-7g4vim916e87b755`
3. 部署全部云函数（右键函数目录 -> 上传并部署：云端安装依赖）
4. 在云函数测试中执行 `initData`
5. 重新编译小程序并按以下顺序验证：
   - 首页加载
   - 商品搜索
   - 发起拼团 / 参团
   - 创建订单
   - 支付（Mock）
   - 订单列表

### 4) CloudBase 云函数配置（当前项目）

当前应存在以下 8 个云函数（运行时统一为 `Nodejs18.15`，入口统一 `index.main`）：

- `getHomeData`
- `search`
- `createGroup`
- `joinGroup`
- `createOrder`
- `payUnifiedOrder`
- `getOrders`
- `initData`

如需一键同步云端代码，可在 CloudBase 工具中对上述函数执行“更新函数代码（updateFunctionCode）”。

### 5) 前端调试建议

- 优先查看编译器报错中的“文件路径 + 行号”
- WXML 中尽量避免复杂内联表达式（尤其三元表达式），推荐改为 `wx:if / wx:elif / wx:else`
- `switchTab` 场景不要依赖 `eventChannel`，跨 Tab 传参建议用 `Storage` 过渡

---

## 编译错误与前端问题修复记录（本次）

### 已修复 1：WXML 三元表达式导致编译失败

现象：编译器提示 `unexpected token '?'`（`/pages/index/index.wxml`）。

处理：已将相关页面的三元表达式改为结构化条件渲染：

- `pages/index/index.wxml`
- `pages/list/index.wxml`
- `pages/orders/index.wxml`
- `pages/detail/index.wxml`

### 已修复 2：首页分类跳转后筛选未生效

现象：首页点击分类后跳转到商品 Tab，筛选状态未正确传递。

原因：`switchTab` 不支持 `eventChannel`。

处理：改为 `Storage` 传参方案：

- 首页写入 `list_category_preset`
- 商品页 `onShow` 读取并应用筛选后清理该键

---

## 配置选项

### 1) 小程序全局配置（`app.js`）

- `globalData.envId`：CloudBase 环境 ID
- `globalData.hotKeywords`：首页热搜词

### 2) 业务常量（`utils/config.js`）

- `VIP_THRESHOLD`：VIP 判定订单阈值（默认 `3`）
- `GROUP_EXPIRE_HOURS`：拼团有效时长（小时）
- `GROUP_PEOPLE_OPTIONS`：拼团人数选项（`[2,3,5]`）
- `PAGE_SIZE`：默认分页大小
- `ORDER_STATUS` / `PAY_STATUS`：订单与支付状态枚举

### 3) 云函数调用封装（`utils/request.js`）

- `callFn(name, data, options)`：统一云函数调用与错误处理
- 可配置加载态：`loading`、`loadingTitle`

### 4) 云数据库集合（已使用）

- `products`
- `categories`
- `groups`
- `orders`
- `users`
- `banners`
- `links`

### 5) 云函数配置（建议固定）

- 运行时：`Nodejs18.15`
- 入口：`index.main`
- 推荐部署方式：云端安装依赖（避免本地依赖差异）
- 函数目录：`cloudfunctions/<functionName>/`

---

## 代码示例

### 示例 1：初始化云能力

```js
wx.cloud.init({
  env: 'cloud1-7g4vim916e87b755',
  traceUser: true
});
```

### 示例 2：前端调用云函数（搜索商品）

```js
const { callFn } = require('./utils/request');

async function searchApple() {
  const data = await callFn('search', {
    keyword: '苹果',
    page: 1,
    pageSize: 10
  });
  console.log(data.list);
}
```

### 示例 3：创建订单

```js
await wx.cloud.callFunction({
  name: 'createOrder',
  data: {
    items: [
      {
        productId: 'your-product-id',
        title: '示例商品',
        cover: '',
        price: 49.9,
        qty: 1
      }
    ],
    shippingFee: 0,
    discount: 0,
    address: {
      name: '张三',
      phone: '13800000000',
      region: '上海市浦东新区',
      detail: '世纪大道100号'
    }
  }
});
```

---

## 截图说明

> 当前仓库未包含业务页面截图，建议补充到 `assets/screenshots/` 目录。

建议至少提供以下截图并在 README 中展示：

1. 首页（轮播 + 分类 + 推荐商品）
2. 搜索结果页（筛选/排序）
3. 商品详情页（拼团信息）
4. 订单确认页
5. 订单列表页

示例 Markdown：

```md
### 首页
![首页截图](./assets/screenshots/home.png)

### 搜索页
![搜索截图](./assets/screenshots/search.png)
```

---

## 常见问题解答（FAQ）

### Q1：为什么首页显示“未获取到用户身份”？
A：云函数依赖 `OPENID`。请确认：
- 小程序已正确初始化云环境（`envId` 正确）
- 在微信开发者工具中使用云开发能力运行
- 非法调用时可通过测试参数传 `openid`（仅测试用途）

### Q2：调用云函数提示 `Function not found`？
A：对应云函数尚未部署或部署到错误环境。请检查函数名称与环境 ID。

### Q3：看不到商品数据？
A：请先调用 `initData` 初始化数据，并确认集合 `products/categories/banners/links` 中有记录。

### Q4：支付为什么不是微信真实支付？
A：当前 `payUnifiedOrder` 为 Mock 实现，仅用于联调验证。上线前必须替换为真实支付链路。

### Q5：如何查看线上运行日志？
A：在 CloudBase 控制台进入“云函数日志”或“日志监控”查看请求与报错详情。

### Q6：报错 `unexpected token '?'` 怎么办？
A：这是 WXML 表达式兼容问题。把 `{{a ? b : c}}` 改为 `wx:if/wx:elif/wx:else` 的结构化写法，再重新编译。

### Q7：`switchTab` 后为什么拿不到 eventChannel 数据？
A：`switchTab` 不支持 `eventChannel`。请改用 `wx.setStorageSync` 临时传值，在目标 Tab 的 `onShow` 中读取并清理。

### Q8：云函数配置怎样才算正确？
A：确认 8 个函数都存在且为 `Active`，运行时为 `Nodejs18.15`，入口为 `index.main`，并能成功调用 `initData/getHomeData/search`。

---

## 贡献指南

欢迎提交改进。建议流程：

1. Fork 本仓库并创建特性分支
2. 提交前自测以下内容：
   - 云函数可部署
   - 核心流程（搜索、拼团、下单、支付、订单）可运行
   - 不引入明显的 UI/逻辑回归
3. 提交 Pull Request，描述：
   - 改动背景
   - 关键实现
   - 测试步骤与结果

建议提交规范：

- `feat:` 新功能
- `fix:` 缺陷修复
- `refactor:` 重构
- `docs:` 文档更新

---

## 许可证信息

当前仓库**未声明开源许可证**。

在未补充 `LICENSE` 文件前，默认视为“保留所有权利”。如需开源，建议补充 MIT/Apache-2.0 等许可证并更新本节。

---

## 联系方式

请根据你的实际信息替换：

- 维护者：`你的名字/团队名`
- 邮箱：`you@example.com`
- Issue 反馈：仓库 `Issues` 页面

---

## 附：当前云端部署状态（最近一次）

- 环境：`cloud1-7g4vim916e87b755`（`ap-shanghai`）
- 云函数：8 个，状态正常
- 初始化数据：已写入（分类/商品/轮播/资讯）
- 核心业务冒烟：通过

详细记录见：`deployment.log`
