"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReceiptVoucherPageSchema = exports.UpdateReceiptVoucherRequestSchema = exports.ReceiptAllocationInputSchema = exports.CreateReceiptVoucherRequestSchema = exports.ReceiptVoucherSchema = exports.AllocationPageSchema = exports.AllocationSchema = exports.AllocationDocTypeSchema = exports.RECEIPT_VOUCHER_TRANSITIONS = exports.ReceiptVoucherStatusSchema = exports.ReceiptMethodSchema = void 0;
const zod_1 = require("zod");
const common_1 = require("./common");
/** 收款方式：银行转账 / 现金 / 余额（余额指客户预存余额抵扣，见余额规则） */
exports.ReceiptMethodSchema = zod_1.z.enum(['bank', 'cash', 'balance']);
/** 收款单：draft -> confirmed -> voided；draft -> voided */
exports.ReceiptVoucherStatusSchema = zod_1.z.enum(['draft', 'confirmed', 'voided']);
/**
 * 显式状态机：作废只从草稿或已确认走，由后端控；voided 为终态。
 * 核销不改状态（核销只针对已确认单据，由后端校验），只改 allocatedAmount 派生值。
 */
exports.RECEIPT_VOUCHER_TRANSITIONS = {
    draft: ['confirmed', 'voided'],
    confirmed: ['voided'],
    voided: [],
};
/**
 * 核销记录：收款单 / 付款单共用，一条记录 = 一次核销动作。
 * 定义在这里、付款单引用：它只有 6 个字段，单独成文件过碎；
 * 放 dashboard.ts 也不合适——dashboard 是聚合/报表契约，不是单据写模型。
 * docType 区分方向：'receipt' 核销到销售订单，'payment' 核销到采购订单。
 */
exports.AllocationDocTypeSchema = zod_1.z.enum(['receipt', 'payment']);
exports.AllocationSchema = zod_1.z.object({
    id: common_1.IdSchema,
    tenantId: common_1.IdSchema,
    docType: exports.AllocationDocTypeSchema,
    /** 被核销的单据 id：收款单或付款单的 id */
    docId: common_1.IdSchema,
    /** 销售订单或采购订单的 id（按 docType 定） */
    orderId: common_1.IdSchema,
    amount: common_1.MoneySchema,
    createdAt: zod_1.z.string().datetime(),
});
exports.AllocationPageSchema = (0, common_1.pageResult)(exports.AllocationSchema);
/**
 * 收款单：一张单可多次核销（部分核销），累计核销不超过单据金额（服务端校验）。
 * - 挂单收款：orderId 有值，customerId 为空时取订单的客户；
 * - 预收：orderId 为空，此时 customerId 必填（建单时校验，见 CreateReceiptVoucherRequestSchema）。
 * - 散客订单可能没客户：customerId 可空。
 */
exports.ReceiptVoucherSchema = zod_1.z.object({
    id: common_1.IdSchema,
    tenantId: common_1.IdSchema,
    receiptNo: zod_1.z.string().min(1).max(64),
    /** 关联客户：可选可空，散客订单无客户时为 null */
    customerId: common_1.IdSchema.nullable().optional(),
    /** 关联销售订单：预收不挂订单时为 null */
    orderId: common_1.IdSchema.nullable().optional(),
    amount: common_1.MoneySchema,
    method: exports.ReceiptMethodSchema,
    status: exports.ReceiptVoucherStatusSchema,
    remark: zod_1.z.string().max(500, '备注最多 500 字').optional(),
    createdAt: zod_1.z.string().datetime(),
    /** 确认时间：未确认时为 null（写法照抄 invoice.ts 的 issuedAt） */
    confirmedAt: zod_1.z.string().datetime().nullable(),
    /** 已核销总额：服务端派生填充（按核销记录汇总），未核销时不填 */
    allocatedAmount: common_1.MoneySchema.optional(),
    /** 未核销金额 = amount − allocatedAmount：服务端派生填充，未核销时不填 */
    unallocatedAmount: common_1.MoneySchema.optional(),
    /**
     * 本次确认自动生成的会计凭证号：仅确认（PATCH status=confirmed）的响应填充，
     * 供前端提示「凭证 记-xxxx 已自动生成」并跳转；列表 / 详情不填，不落库。
     */
    generatedVoucherNo: zod_1.z.string().optional(),
});
/**
 * 建收款单：金额必须大于 0（写法照抄 invoice.ts 的 Money 输入习惯）。
 * 校验规则（服务端执行，建单时校验）：
 * - 无 orderId 时 customerId 必填（预收必须挂客户）；
 * - 有 orderId 时 customerId 为空则取订单的客户。
 */
exports.CreateReceiptVoucherRequestSchema = zod_1.z
    .object({
    customerId: common_1.IdSchema.nullable().optional(),
    orderId: common_1.IdSchema.nullable().optional(),
    /** 收款金额（分）：必须大于 0 */
    amount: common_1.MoneySchema.refine((m) => m.amount > 0, '收款金额必须大于 0'),
    method: exports.ReceiptMethodSchema,
    remark: zod_1.z.string().max(500, '备注最多 500 字').optional(),
})
    .superRefine((v, ctx) => {
    if (!v.orderId && !v.customerId) {
        ctx.addIssue({
            code: zod_1.z.ZodIssueCode.custom,
            message: '预收必须挂客户：无订单时 customerId 必填',
            path: ['customerId'],
        });
    }
});
/** 核销输入（嵌套在 PATCH body 里）：关联订单 + 本次核销金额，金额必须大于 0 */
exports.ReceiptAllocationInputSchema = zod_1.z.object({
    orderId: common_1.IdSchema,
    amount: common_1.MoneySchema.refine((m) => m.amount > 0, '核销金额必须大于 0'),
});
/**
 * PATCH /finance/receipts/:id 的 body：确认 / 作废 / 核销三个操作共用一个 body（RESTful，
 * 不再为 confirm / void / allocate 各建动作端点与请求 schema）。
 * - 只改状态：{ status: 'confirmed' } 或 { status: 'voided' }；
 * - 做一次核销：{ allocation: { orderId, amount } }；
 * - status 与 allocation 同时带时 schema 上允许组合，是否合法由后端状态机校验
 *   （例如核销一般只针对已确认单据，草稿单核销由后端拒绝）。
 * - body 至少含 status 或 allocation 其中之一，空 body 由本 schema 拒绝。
 * 注意：status 只接受 confirmed / voided——草稿是建单时的初始状态，不可由 PATCH 回到草稿。
 */
exports.UpdateReceiptVoucherRequestSchema = zod_1.z
    .object({
    status: zod_1.z.enum(['confirmed', 'voided']).optional(),
    allocation: exports.ReceiptAllocationInputSchema.optional(),
})
    .refine((v) => v.status !== undefined || v.allocation !== undefined, {
    message: '至少要带 status 或 allocation 其中之一',
});
exports.ReceiptVoucherPageSchema = (0, common_1.pageResult)(exports.ReceiptVoucherSchema);
