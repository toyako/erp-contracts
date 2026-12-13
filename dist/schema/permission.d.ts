import { z } from 'zod';
/**
 * 权限目录（第 11 步）：唯一真源。
 * 每个菜单/功能页一个 feature，分“看 / 改”两档：
 * - `{feature}:view`：能打开页面、读列表与明细；
 * - `{feature}:edit`：能新建、编辑、提交、审核、确认等写操作；edit 蕴含 view。
 * feature 与 src/router/index.ts 的叶子路由、src/layouts/erp/index.vue 的 navGroups 一一对应；
 * 系统设置页内含用户管理、审批流、权限矩阵三个子功能，各占一个 feature（路由同为 /erp/system/setting）。
 */
export declare const PERMISSION_FEATURES: readonly [{
    readonly feature: "workbench.overview";
    readonly group: "工作台";
    readonly label: "经营概览";
    readonly route: "/erp/workbench/overview";
}, {
    readonly feature: "workbench.todo";
    readonly group: "工作台";
    readonly label: "待办中心";
    readonly route: "/erp/workbench/todo";
}, {
    readonly feature: "workbench.approvals";
    readonly group: "工作台";
    readonly label: "待我审批";
    readonly route: "/erp/workbench/todo";
}, {
    readonly feature: "product.list";
    readonly group: "商品中心";
    readonly label: "商品管理";
    readonly route: "/erp/product/list";
}, {
    readonly feature: "product.categories";
    readonly group: "商品中心";
    readonly label: "商品分类";
    readonly route: "/erp/product/categories";
}, {
    readonly feature: "product.prices";
    readonly group: "商品中心";
    readonly label: "价格档案";
    readonly route: "/erp/product/prices";
}, {
    readonly feature: "purchase.orders";
    readonly group: "采购管理";
    readonly label: "采购订单";
    readonly route: "/erp/purchase/orders";
}, {
    readonly feature: "purchase.receipts";
    readonly group: "采购管理";
    readonly label: "采购入库单";
    readonly route: "/erp/purchase/receipts";
}, {
    readonly feature: "purchase.suppliers";
    readonly group: "采购管理";
    readonly label: "供应商";
    readonly route: "/erp/purchase/suppliers";
}, {
    readonly feature: "stock.lots";
    readonly group: "库存管理";
    readonly label: "批次库存";
    readonly route: "/erp/stock/lots";
}, {
    readonly feature: "stock.flow";
    readonly group: "库存管理";
    readonly label: "库存流水";
    readonly route: "/erp/stock/flow";
}, {
    readonly feature: "stock.transfer";
    readonly group: "库存管理";
    readonly label: "调拨与盘点";
    readonly route: "/erp/stock/transfer";
}, {
    readonly feature: "stock.warehouses";
    readonly group: "库存管理";
    readonly label: "仓库档案";
    readonly route: "/erp/stock/warehouses";
}, {
    readonly feature: "sales.orders";
    readonly group: "销售管理";
    readonly label: "销售订单";
    readonly route: "/erp/sales/orders";
}, {
    readonly feature: "sales.quotations";
    readonly group: "销售管理";
    readonly label: "报价单";
    readonly route: "/erp/sales/quotations";
}, {
    readonly feature: "sales.shipments";
    readonly group: "销售管理";
    readonly label: "发货单";
    readonly route: "/erp/sales/shipments";
}, {
    readonly feature: "sales.rma";
    readonly group: "销售管理";
    readonly label: "售后退货";
    readonly route: "/erp/sales/rma";
}, {
    readonly feature: "sales.exchanges";
    readonly group: "销售管理";
    readonly label: "换货管理";
    readonly route: "/erp/sales/exchanges";
}, {
    readonly feature: "finance.customers";
    readonly group: "客户与财务";
    readonly label: "客户中心";
    readonly route: "/erp/finance/customers";
}, {
    readonly feature: "finance.receivables";
    readonly group: "客户与财务";
    readonly label: "应收应付";
    readonly route: "/erp/finance/receivables";
}, {
    readonly feature: "finance.receipts";
    readonly group: "客户与财务";
    readonly label: "收款单";
    readonly route: "/erp/finance/receipts";
}, {
    readonly feature: "finance.payments";
    readonly group: "客户与财务";
    readonly label: "付款单";
    readonly route: "/erp/finance/payments";
}, {
    readonly feature: "finance.invoices";
    readonly group: "客户与财务";
    readonly label: "发票管理";
    readonly route: "/erp/finance/invoices";
}, {
    readonly feature: "finance.vouchers";
    readonly group: "客户与财务";
    readonly label: "会计凭证";
    readonly route: "/erp/finance/vouchers";
}, {
    readonly feature: "finance.accounts";
    readonly group: "客户与财务";
    readonly label: "科目余额表";
    readonly route: "/erp/finance/accounts";
}, {
    readonly feature: "report.analysis";
    readonly group: "分析";
    readonly label: "报表分析";
    readonly route: "/erp/report/analysis";
}, {
    readonly feature: "system.users";
    readonly group: "系统";
    readonly label: "用户与角色";
    readonly route: "/erp/system/setting";
}, {
    readonly feature: "system.approval-rules";
    readonly group: "系统";
    readonly label: "审批流配置";
    readonly route: "/erp/system/setting";
}, {
    readonly feature: "system.permissions";
    readonly group: "系统";
    readonly label: "权限矩阵";
    readonly route: "/erp/system/setting";
}, {
    readonly feature: "system.audit";
    readonly group: "系统";
    readonly label: "操作日志";
    readonly route: "/erp/system/audit";
}];
export type PermissionFeature = (typeof PERMISSION_FEATURES)[number]['feature'];
export type PermissionKey = `${PermissionFeature}:view` | `${PermissionFeature}:edit`;
/** 60 个权限点：30 个 feature × 看/改两档，由 PERMISSION_FEATURES 派生 */
export declare const PERMISSION_KEYS: readonly [PermissionKey, ...PermissionKey[]];
export declare const PermissionKeySchema: z.ZodEnum<[PermissionKey, ...PermissionKey[]]>;
/** 角色权限行：按行存授权；某角色一行都没有时走代码默认（见 api permission.service.ts） */
export declare const RolePermissionSchema: z.ZodObject<{
    id: z.ZodString;
    tenantId: z.ZodString;
    role: z.ZodEnum<["admin", "sales", "readonly"]>;
    permission: z.ZodEnum<[PermissionKey, ...PermissionKey[]]>;
    granted: z.ZodBoolean;
    createdAt: z.ZodString;
    updatedAt: z.ZodString;
}, "strip", z.ZodTypeAny, {
    id: string;
    tenantId: string;
    role: "admin" | "sales" | "readonly";
    permission: PermissionKey;
    granted: boolean;
    createdAt: string;
    updatedAt: string;
}, {
    id: string;
    tenantId: string;
    role: "admin" | "sales" | "readonly";
    permission: PermissionKey;
    granted: boolean;
    createdAt: string;
    updatedAt: string;
}>;
export type RolePermission = z.infer<typeof RolePermissionSchema>;
/** GET /iam/roles/:role/permissions：该角色当前生效的已授权限；无库记录时返回代码默认，并标 isDefault */
export declare const RolePermissionsResponseSchema: z.ZodObject<{
    role: z.ZodEnum<["admin", "sales", "readonly"]>;
    permissions: z.ZodArray<z.ZodEnum<[PermissionKey, ...PermissionKey[]]>, "many">;
    isDefault: z.ZodBoolean;
}, "strip", z.ZodTypeAny, {
    role: "admin" | "sales" | "readonly";
    permissions: PermissionKey[];
    isDefault: boolean;
}, {
    role: "admin" | "sales" | "readonly";
    permissions: PermissionKey[];
    isDefault: boolean;
}>;
export type RolePermissionsResponse = z.infer<typeof RolePermissionsResponseSchema>;
/** PUT /iam/roles/:role/permissions：全量替换该角色的授权；edit 会自动带上 view；admin 不可改 */
export declare const UpdateRolePermissionsRequestSchema: z.ZodObject<{
    permissions: z.ZodArray<z.ZodEnum<[PermissionKey, ...PermissionKey[]]>, "many">;
}, "strip", z.ZodTypeAny, {
    permissions: PermissionKey[];
}, {
    permissions: PermissionKey[];
}>;
export type UpdateRolePermissionsRequest = z.infer<typeof UpdateRolePermissionsRequestSchema>;
/** GET /iam/me/permissions：当前登录账号的生效权限（多角色并集，edit 已展开成 view） */
export declare const MyPermissionsResponseSchema: z.ZodObject<{
    permissions: z.ZodArray<z.ZodEnum<[PermissionKey, ...PermissionKey[]]>, "many">;
}, "strip", z.ZodTypeAny, {
    permissions: PermissionKey[];
}, {
    permissions: PermissionKey[];
}>;
export type MyPermissionsResponse = z.infer<typeof MyPermissionsResponseSchema>;
