# @erp/contracts

> **ERP 平台四仓库之一**：[erp-contracts](https://github.com/toyako/erp-contracts)（本仓，公开）· [erp-api](https://github.com/toyako/erp-api)（公开）· erp-admin（私有，[演示站](https://erp.yunzhiwu.xyz)）· erp-desktop（私有，[桌面演示](https://erp-desktop-renderer.vercel.app/)）

四端共享的契约真源。后端 API、管理端 Web、桌面端 Electron 对同一份业务对象的理解——字段、枚举、状态、校验规则——全部定义在这里，用 [Zod](https://zod.dev) schema 表达，一处修改、四端同步，不靠口头约定对齐。

## 为什么单独一个仓库

- **类型与运行时校验同源**：Zod schema 既推导 TypeScript 类型，又能在接口边界做运行时校验，前后端用的是同一份定义，不会出现「前端以为是可选、后端其实必填」的漂移。
- **共享目录只放一份**：权限目录、会计科目目录这类全系统共用的常量也放在这里，后端守卫、前端菜单、设置页矩阵读的是同一份数据。
- **消费方零构建耦合**：`dist/` 构建产物随源码一起提交，消费方通过 `file:../erp-contracts` 引用，不需要先构建本仓就能安装和部署。

## 包含什么

`src/schema/` 下按业务域拆分，每个文件导出该域的实体 schema、请求/响应 schema 与枚举：

| 域 | 文件 |
|---|---|
| 通用与身份 | `common`（金额、分页等）、`iam`（登录、主体）、`permission`（权限目录） |
| 商品与库存 | `product`、`category`、`price-tier`、`warehouse`、`inventory`（批次、占用明细、货位 `ShelfPosition`） |
| 销售 | `sales`、`quotation`（报价单）、`shipment`、`rma`（退货）、`exchange`（换货）、`invoice` |
| 采购 | `purchase`、`purchase-receipt`（入库单） |
| 财务 | `receipt-voucher`（收款单）、`payment-voucher`（付款单）、`accounting`（科目目录、会计凭证、余额表） |
| 流程与系统 | `approval-rule`（审批规则与实例）、`transfer`（调拨）、`stocktake`（盘点）、`customer`、`dashboard`、`audit`、`import` |

两个值得单独看的共享目录：

- **权限目录**（`permission.ts`）：30 个 feature × 看/改两档 = 60 个权限点，由 `PERMISSION_FEATURES` 派生。后端 `@RequirePermission` 守卫、管理端菜单显隐与权限矩阵设置页都以此为准。
- **科目目录**（`accounting.ts`）：12 个会计科目（`ACCOUNT_CATALOG`，含类别与余额方向），总账凭证的借贷分录只能引用目录内科目；凭证状态机（草稿 → 已审核 → 已记账，已记账只能红冲）也定义在这里。

金额统一用整数分表达（`common.ts` 的 Money），避免浮点误差跨端传递。

批次货位也定义在这里：`ShelfPositionSchema`（`inventory.ts`，排 aisle / 列 bay / 层 level，正整数），`InventoryLot.shelfPosition` 可空（null = 未编货位，后端不造假数据，管理端 3D 仓库页自行派生示意位置并注明）。入库行与批次更新请求共用同一 schema，扫码上架的货架码（如 `WH001-A01-B03-L2`）解析后落的也是这三个字段——管理端仓库 3D 的搜索定位、拣货路径、效期预警、占用可视化全部以此为坐标真源。

## 目录结构

```
src/
  index.ts          # 统一出口，re-export 全部 schema
  schema/           # 按业务域拆分的 Zod schema（见上表）
dist/               # tsc 构建产物，随源码一起提交（见下）
package.json        # main/types 指向 dist/，exports 支持子路径 @erp/contracts/schema/*
```

## 怎么被消费

四仓库并列存放，消费方在 `package.json` 里以本地路径引用：

```json
"dependencies": { "@erp/contracts": "file:../erp-contracts" }
```

- erp-api（NestJS 后端）：接口入参用 schema 做运行时校验，领域层只依赖这里的类型。
- erp-admin（Vue 3 管理端，私有）：表单校验、枚举文案、权限判断与后端共用同一份定义。
- erp-desktop（Electron 桌面端，私有）：demo 模式的本地镜像逻辑按同一契约实现。

也可以按子路径只引单个域：`import { ... } from '@erp/contracts/schema/sales'`。

## 改契约的规矩

`package.json` 的 `main`/`types` 指向 `dist/`，消费方拿到的是构建产物，所以：

1. 改 `src/` 后必须 `pnpm build`（`tsc -p tsconfig.build.json`）重建 `dist/`，并把 `dist/` 与源码一起提交——只提交源码，消费方 CI 与部署拿到的还是旧类型、旧运行时值。
2. 改了共享枚举/类型后，grep `dist/` 核查所有内联引用它的产物文件一并更新（曾因此漏推一个 `.d.ts` 让消费方 CI 的 typecheck 挂掉）。
3. 新增 schema 文件后，消费方本地要重新 `pnpm install` 重链接 `file:` 副本，新文件才会过去。
4. 推送顺序：contracts 先于 api / admin / desktop，消费方 CI 要读本仓最新 main。

## 本地开发

```bash
pnpm install
pnpm build       # tsc 构建到 dist/
pnpm typecheck   # tsc --noEmit
pnpm test        # schema 冒烟测试 68 条（每域合法/非法各一条，含货位校验）
```

唯一运行时依赖是 `zod`。本仓 CI 跑 typecheck + 冒烟测试 + 构建，并校验 `dist/` 与源码一致（改 src 忘重建 dist 会红）；消费方（erp-api / erp-admin）的 CI 再做集成验证。
