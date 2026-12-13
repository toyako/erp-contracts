"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SalesOrderPageSchema = exports.UpdateOrderRequestSchema = exports.CreateOrderRequestSchema = exports.SalesOrderSchema = exports.OrderLineSchema = exports.ORDER_TRANSITIONS = exports.OrderStatusSchema = void 0;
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
    /** 已收款金额：服务端派生填充（按收款核销汇总），后续逻辑波次填充，未填充时不带 */
    paidAmount: common_1.MoneySchema.optional(),
    /** 待收款金额 = total − paidAmount：服务端派生填充，未填充时不带 */
    remainingAmount: common_1.MoneySchema.optional(),
    createdAt: zod_1.z.string().datetime(),
});
/** 客户端只传 SKU 与数量，绝不接收金额；customerId 可选，传了则校验客户存在 */
exports.CreateOrderRequestSchema = zod_1.z
    .object({
    customerId: common_1.IdSchema.nullable().optional(),
    /** 由报价单转单：行与客户取自报价单本身（见 quotation.ts 转单说明） */
    quotationId: common_1.IdSchema.optional(),
    lines: zod_1.z
        .array(zod_1.z.object({ skuId: common_1.IdSchema, quantity: zod_1.z.number().int().positive() }))
        .min(1)
        .optional(),
})
    .superRefine((v, ctx) => {
    if (v.quotationId !== undefined) {
        // 带 quotationId 时行与客户必须缺省，以报价单本身为准
        if (v.lines !== undefined) {
            ctx.addIssue({
                code: zod_1.z.ZodIssueCode.custom,
                message: '带 quotationId 时 lines 必须缺省，行取自报价单本身',
                path: ['lines'],
            });
        }
        if (v.customerId !== undefined) {
            ctx.addIssue({
                code: zod_1.z.ZodIssueCode.custom,
                message: '带 quotationId 时 customerId 必须缺省，客户取自报价单本身',
                path: ['customerId'],
            });
        }
    }
    else if (v.lines === undefined) {
        ctx.addIssue({
            code: zod_1.z.ZodIssueCode.custom,
            message: '不带 quotationId 时 lines 必填',
            path: ['lines'],
        });
    }
});
/**
 * PATCH /sales/orders/:id 的 body：确认 / 履约 / 取消三个操作共用一个 body（RESTful，
 * 不再为 confirm / fulfill / cancel 各建动作端点与请求 schema）。
 * - status 只接受 confirmed / fulfilled / cancelled——paid 只能由收款单确认/核销的
 *   副作用产生，不可由订单 PATCH 直达；draft 是建单时的初始状态，不可由 PATCH 回到草稿。
 * - 空 body 由本 schema 拒绝；非法流转仍由后端状态机校验（409）。
 * - 草稿编辑字段 customerId / lines 与 status 共用一个 body（全部可选，不传行为不变）；
 *   编辑逻辑（仅草稿、重算价、库存占用调整）见后续逻辑波次，本波次只加 schema。
 */
exports.UpdateOrderRequestSchema = zod_1.z
    .object({
    status: zod_1.z.enum(['confirmed', 'fulfilled', 'cancelled']).optional(),
    /** 草稿编辑：改客户（传 null = 清除客户）；仅草稿可改由后端校验，见后续逻辑波次 */
    customerId: common_1.IdSchema.nullable().optional(),
    /** 草稿编辑：改行（与建单同形，行价由服务端重算）；仅草稿可改由后端校验 */
    lines: zod_1.z
        .array(zod_1.z.object({ skuId: common_1.IdSchema, quantity: zod_1.z.number().int().positive() }))
        .min(1)
        .optional(),
})
    .refine((v) => v.status !== undefined || v.customerId !== undefined || v.lines !== undefined, {
    message: '至少要带 status、customerId 或 lines 其中之一',
});
exports.SalesOrderPageSchema = (0, common_1.pageResult)(exports.SalesOrderSchema);
