"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentVoucherPageSchema = exports.UpdatePaymentVoucherRequestSchema = exports.PaymentAllocationInputSchema = exports.CreatePaymentVoucherRequestSchema = exports.PaymentVoucherSchema = exports.PAYMENT_VOUCHER_TRANSITIONS = exports.PaymentVoucherStatusSchema = exports.PaymentMethodSchema = void 0;
const zod_1 = require("zod");
const common_1 = require("./common");
/** 付款方式：银行转账 / 现金。供应商没有余额，**不要** balance（与收款单区分）。 */
exports.PaymentMethodSchema = zod_1.z.enum(['bank', 'cash']);
/** 付款单：draft -> confirmed -> voided；draft -> voided（与收款单同三态） */
exports.PaymentVoucherStatusSchema = zod_1.z.enum(['draft', 'confirmed', 'voided']);
/** 显式状态机：作废只从草稿或已确认走，由后端控；voided 为终态（与收款单同款） */
exports.PAYMENT_VOUCHER_TRANSITIONS = {
    draft: ['confirmed', 'voided'],
    confirmed: ['voided'],
    voided: [],
};
/**
 * 核销记录与收款单共用，唯一定义在 receipt-voucher.ts（AllocationSchema），
 * 这里不再重导出——index.ts 的 export * 会把两模块同名导出判为歧义而丢掉，
 * api / admin 统一从 receipt-voucher（或包根）import AllocationSchema。
 */
/**
 * 付款单：一张单可多次核销（部分核销），累计核销不超过单据金额（服务端校验）。
 * - 挂单付款：purchaseOrderId 有值，supplierId 为空时取采购单的供应商；
 * - 预付：purchaseOrderId 为空，此时 supplierId 必填（建单时校验，见 CreatePaymentVoucherRequestSchema）。
 * - supplierId 可空：与收款单 customerId 可空同口径。
 */
exports.PaymentVoucherSchema = zod_1.z.object({
    id: common_1.IdSchema,
    tenantId: common_1.IdSchema,
    paymentNo: zod_1.z.string().min(1).max(64),
    /** 关联供应商：可选可空 */
    supplierId: common_1.IdSchema.nullable().optional(),
    /** 关联采购订单：预付不挂采购单时为 null */
    purchaseOrderId: common_1.IdSchema.nullable().optional(),
    amount: common_1.MoneySchema,
    method: exports.PaymentMethodSchema,
    status: exports.PaymentVoucherStatusSchema,
    remark: zod_1.z.string().max(500, '备注最多 500 字').optional(),
    createdAt: zod_1.z.string().datetime(),
    /** 确认时间：未确认时为 null（写法照抄 invoice.ts 的 issuedAt） */
    confirmedAt: zod_1.z.string().datetime().nullable(),
    /** 已核销总额：服务端派生填充（按核销记录汇总），未核销时不填 */
    allocatedAmount: common_1.MoneySchema.optional(),
    /** 未核销金额 = amount − allocatedAmount：服务端派生填充，未核销时不填 */
    unallocatedAmount: common_1.MoneySchema.optional(),
});
/**
 * 建付款单：金额必须大于 0（写法照抄 invoice.ts 的 Money 输入习惯）。
 * 校验规则（服务端执行，建单时校验）：
 * - 无 purchaseOrderId 时 supplierId 必填（预付必须挂供应商）；
 * - 有 purchaseOrderId 时 supplierId 为空则取采购单的供应商。
 */
exports.CreatePaymentVoucherRequestSchema = zod_1.z
    .object({
    supplierId: common_1.IdSchema.nullable().optional(),
    purchaseOrderId: common_1.IdSchema.nullable().optional(),
    /** 付款金额（分）：必须大于 0 */
    amount: common_1.MoneySchema.refine((m) => m.amount > 0, '付款金额必须大于 0'),
    method: exports.PaymentMethodSchema,
    remark: zod_1.z.string().max(500, '备注最多 500 字').optional(),
})
    .superRefine((v, ctx) => {
    if (!v.purchaseOrderId && !v.supplierId) {
        ctx.addIssue({
            code: zod_1.z.ZodIssueCode.custom,
            message: '预付必须挂供应商：无采购单时 supplierId 必填',
            path: ['supplierId'],
        });
    }
});
/** 核销输入（嵌套在 PATCH body 里）：关联采购订单 + 本次核销金额，金额必须大于 0 */
exports.PaymentAllocationInputSchema = zod_1.z.object({
    purchaseOrderId: common_1.IdSchema,
    amount: common_1.MoneySchema.refine((m) => m.amount > 0, '核销金额必须大于 0'),
});
/**
 * PATCH /finance/payments/:id 的 body：确认 / 作废 / 核销三个操作共用一个 body（RESTful，
 * 不再为 confirm / void / allocate 各建动作端点与请求 schema），与收款单同款。
 * - 只改状态：{ status: 'confirmed' } 或 { status: 'voided' }；
 * - 做一次核销：{ allocation: { purchaseOrderId, amount } }；
 * - status 与 allocation 同时带时 schema 上允许组合，是否合法由后端状态机校验
 *   （例如核销一般只针对已确认单据，草稿单核销由后端拒绝）。
 * - body 至少含 status 或 allocation 其中之一，空 body 由本 schema 拒绝。
 * 注意：status 只接受 confirmed / voided——草稿是建单时的初始状态，不可由 PATCH 回到草稿。
 */
exports.UpdatePaymentVoucherRequestSchema = zod_1.z
    .object({
    status: zod_1.z.enum(['confirmed', 'voided']).optional(),
    allocation: exports.PaymentAllocationInputSchema.optional(),
    /** 草稿编辑：改付款金额（分，必须大于 0，与建单同口径）；仅草稿可改由后端校验，见后续逻辑波次 */
    amount: common_1.MoneySchema.refine((m) => m.amount > 0, '付款金额必须大于 0').optional(),
})
    .refine((v) => v.status !== undefined || v.allocation !== undefined || v.amount !== undefined, {
    message: '至少要带 status、allocation 或 amount 其中之一',
});
exports.PaymentVoucherPageSchema = (0, common_1.pageResult)(exports.PaymentVoucherSchema);
