"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SalesOrderPageSchema = exports.CreateOrderRequestSchema = exports.SalesOrderSchema = exports.OrderLineSchema = exports.ORDER_TRANSITIONS = exports.OrderStatusSchema = void 0;
const zod_1 = require("zod");
const common_1 = require("./common");
exports.OrderStatusSchema = zod_1.z.enum([
    'draft',
    'confirmed',
    'paid',
    'fulfilled',
    'cancelled',
]);
/** 显式状态机：终态不可回退，见 docs/domain/state-machines.md */
exports.ORDER_TRANSITIONS = {
    draft: ['confirmed', 'cancelled'],
    confirmed: ['paid', 'cancelled'],
    /**
     * paid -> confirmed 只可由收款单作废回退：订单仍为 paid、无发货单、
     * 删掉该收款单的核销后累计核销 < 净应收时（见 api 收款单作废逻辑）。
     * 除此之外 paid 只进 fulfilled，不可回退。
     */
    paid: ['fulfilled', 'confirmed'],
    fulfilled: [],
    cancelled: [],
};
exports.OrderLineSchema = zod_1.z.object({
    id: common_1.IdSchema,
    skuId: common_1.IdSchema,
    quantity: zod_1.z.number().int().positive(),
    /** 成交价由服务端定价服务写入 */
    unitPrice: common_1.MoneySchema,
});
exports.SalesOrderSchema = zod_1.z.object({
    id: common_1.IdSchema,
    tenantId: common_1.IdSchema,
    orderNo: zod_1.z.string().min(1).max(64),
    /** 关联客户：可选可空，老数据仍能校验；建单时传了就存，不传为 null */
    customerId: common_1.IdSchema.nullable().optional(),
    status: exports.OrderStatusSchema,
    lines: zod_1.z.array(exports.OrderLineSchema).min(1),
    total: common_1.MoneySchema,
    createdAt: zod_1.z.string().datetime(),
});
/** 客户端只传 SKU 与数量，绝不接收金额；customerId 可选，传了则校验客户存在 */
exports.CreateOrderRequestSchema = zod_1.z.object({
    customerId: common_1.IdSchema.nullable().optional(),
    lines: zod_1.z
        .array(zod_1.z.object({ skuId: common_1.IdSchema, quantity: zod_1.z.number().int().positive() }))
        .min(1),
});
exports.SalesOrderPageSchema = (0, common_1.pageResult)(exports.SalesOrderSchema);
