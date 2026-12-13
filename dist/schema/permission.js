"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MyPermissionsResponseSchema = exports.UpdateRolePermissionsRequestSchema = exports.RolePermissionsResponseSchema = exports.RolePermissionSchema = exports.PermissionKeySchema = exports.PERMISSION_KEYS = exports.PERMISSION_FEATURES = void 0;
const zod_1 = require("zod");
const common_1 = require("./common");
const iam_1 = require("./iam");
/**
 * 权限目录（第 11 步）：唯一真源。
 * 每个菜单/功能页一个 feature，分“看 / 改”两档：
 * - `{feature}:view`：能打开页面、读列表与明细；
 * - `{feature}:edit`：能新建、编辑、提交、审核、确认等写操作；edit 蕴含 view。
 * feature 与 src/router/index.ts 的叶子路由、src/layouts/erp/index.vue 的 navGroups 一一对应；
 * 系统设置页内含用户管理、审批流、权限矩阵三个子功能，各占一个 feature（路由同为 /erp/system/setting）。
 */
exports.PERMISSION_FEATURES = [
    { feature: 'workbench.overview', group: '工作台', label: '经营概览', route: '/erp/workbench/overview' },
    { feature: 'workbench.todo', group: '工作台', label: '待办中心', route: '/erp/workbench/todo' },
    { feature: 'workbench.approvals', group: '工作台', label: '待我审批', route: '/erp/workbench/todo' },
    { feature: 'product.list', group: '商品中心', label: '商品管理', route: '/erp/product/list' },
    { feature: 'product.categories', group: '商品中心', label: '商品分类', route: '/erp/product/categories' },
    { feature: 'product.prices', group: '商品中心', label: '价格档案', route: '/erp/product/prices' },
    { feature: 'purchase.orders', group: '采购管理', label: '采购订单', route: '/erp/purchase/orders' },
    { feature: 'purchase.receipts', group: '采购管理', label: '采购入库单', route: '/erp/purchase/receipts' },
    { feature: 'purchase.suppliers', group: '采购管理', label: '供应商', route: '/erp/purchase/suppliers' },
    { feature: 'stock.lots', group: '库存管理', label: '批次库存', route: '/erp/stock/lots' },
    { feature: 'stock.flow', group: '库存管理', label: '库存流水', route: '/erp/stock/flow' },
    { feature: 'stock.transfer', group: '库存管理', label: '调拨与盘点', route: '/erp/stock/transfer' },
    { feature: 'stock.warehouses', group: '库存管理', label: '仓库档案', route: '/erp/stock/warehouses' },
    { feature: 'sales.orders', group: '销售管理', label: '销售订单', route: '/erp/sales/orders' },
    { feature: 'sales.quotations', group: '销售管理', label: '报价单', route: '/erp/sales/quotations' },
    { feature: 'sales.shipments', group: '销售管理', label: '发货单', route: '/erp/sales/shipments' },
    { feature: 'sales.rma', group: '销售管理', label: '售后退货', route: '/erp/sales/rma' },
    { feature: 'sales.exchanges', group: '销售管理', label: '换货管理', route: '/erp/sales/exchanges' },
    { feature: 'finance.customers', group: '客户与财务', label: '客户中心', route: '/erp/finance/customers' },
    { feature: 'finance.receivables', group: '客户与财务', label: '应收应付', route: '/erp/finance/receivables' },
    { feature: 'finance.receipts', group: '客户与财务', label: '收款单', route: '/erp/finance/receipts' },
    { feature: 'finance.payments', group: '客户与财务', label: '付款单', route: '/erp/finance/payments' },
    { feature: 'finance.invoices', group: '客户与财务', label: '发票管理', route: '/erp/finance/invoices' },
    { feature: 'finance.vouchers', group: '客户与财务', label: '会计凭证', route: '/erp/finance/vouchers' },
    { feature: 'finance.accounts', group: '客户与财务', label: '科目余额表', route: '/erp/finance/accounts' },
    { feature: 'report.analysis', group: '分析', label: '报表分析', route: '/erp/report/analysis' },
    { feature: 'system.users', group: '系统', label: '用户与角色', route: '/erp/system/setting' },
    { feature: 'system.approval-rules', group: '系统', label: '审批流配置', route: '/erp/system/setting' },
    { feature: 'system.permissions', group: '系统', label: '权限矩阵', route: '/erp/system/setting' },
    { feature: 'system.audit', group: '系统', label: '操作日志', route: '/erp/system/audit' },
];
/** 60 个权限点：30 个 feature × 看/改两档，由 PERMISSION_FEATURES 派生 */
exports.PERMISSION_KEYS = exports.PERMISSION_FEATURES.flatMap((f) => [`${f.feature}:view`, `${f.feature}:edit`]);
exports.PermissionKeySchema = zod_1.z.enum(exports.PERMISSION_KEYS);
/** 角色权限行：按行存授权；某角色一行都没有时走代码默认（见 api permission.service.ts） */
exports.RolePermissionSchema = zod_1.z.object({
    id: common_1.IdSchema,
    tenantId: common_1.IdSchema,
    role: iam_1.RoleSchema,
    permission: exports.PermissionKeySchema,
    granted: zod_1.z.boolean(),
    createdAt: zod_1.z.string(),
    updatedAt: zod_1.z.string(),
});
/** GET /iam/roles/:role/permissions：该角色当前生效的已授权限；无库记录时返回代码默认，并标 isDefault */
exports.RolePermissionsResponseSchema = zod_1.z.object({
    role: iam_1.RoleSchema,
    permissions: zod_1.z.array(exports.PermissionKeySchema),
    isDefault: zod_1.z.boolean(),
});
/** PUT /iam/roles/:role/permissions：全量替换该角色的授权；edit 会自动带上 view；admin 不可改 */
exports.UpdateRolePermissionsRequestSchema = zod_1.z.object({
    permissions: zod_1.z.array(exports.PermissionKeySchema),
});
/** GET /iam/me/permissions：当前登录账号的生效权限（多角色并集，edit 已展开成 view） */
exports.MyPermissionsResponseSchema = zod_1.z.object({
    permissions: zod_1.z.array(exports.PermissionKeySchema),
});
