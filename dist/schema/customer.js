"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CustomerCreditSummarySchema = exports.CustomerReceivableAgingPageSchema = exports.CustomerReceivableAgingRowSchema = exports.AgingBucketsSchema = exports.ReceivableAgingBucketSchema = exports.CustomerPageSchema = exports.UpdateCustomerRequestSchema = exports.CreateCustomerRequestSchema = exports.BalanceTransactionListQuerySchema = exports.TopupRequestSchema = exports.BalanceTransactionSchema = exports.BalanceTransactionKindSchema = exports.UpdateCustomerFollowupRequestSchema = exports.CreateCustomerFollowupRequestSchema = exports.CustomerFollowupListQuerySchema = exports.CustomerFollowupSchema = exports.UpdateLevelRuleRequestSchema = exports.LevelRuleSchema = exports.CustomerSchema = exports.CustomerLevelSchema = void 0;
const zod_1 = require("zod");
const common_1 = require("./common");
const sales_1 = require("./sales");
/** 客户等级：普通 / VIP */
exports.CustomerLevelSchema = zod_1.z.enum(['regular', 'vip']);
/**
 * 客户档案：totalSpent 为服务端计算的只读字段（全部非 cancelled 订单金额之和）；
 * balance 为预存款余额（充值/余额支付改动，不走 PATCH）；
 * creditLimit 为信用额度：null = 不限额（建单不校验），0 = 零额度冻结（任何金额 >0 的新单都被拦）。
 * 已用额度口径见 CustomerCreditSummarySchema 注释。
 */
exports.CustomerSchema = zod_1.z.object({
    id: common_1.IdSchema,
    tenantId: common_1.IdSchema,
    code: zod_1.z.string().min(1).max(32),
    name: zod_1.z.string().min(1).max(64),
    phone: zod_1.z.string().nullable(),
    level: exports.CustomerLevelSchema,
    enabled: zod_1.z.boolean(),
    totalSpent: common_1.MoneySchema,
    balance: common_1.MoneySchema,
    creditLimit: common_1.MoneySchema.nullable(),
    createdAt: zod_1.z.string(),
});
/** 等级规则：累计消费达到 minSpent 即升到该等级；取满足条件的最高等级 */
exports.LevelRuleSchema = zod_1.z.object({
    id: common_1.IdSchema,
    tenantId: common_1.IdSchema,
    level: exports.CustomerLevelSchema,
    minSpent: common_1.MoneySchema,
});
/** 改等级门槛：金额为分，必须 ≥0 */
exports.UpdateLevelRuleRequestSchema = zod_1.z.object({
    minSpent: common_1.MoneySchema.refine((m) => m.amount >= 0, '门槛金额不能为负'),
});
/** 客户跟进记录：nextAt 到期未完成会进待办 */
exports.CustomerFollowupSchema = zod_1.z.object({
    id: common_1.IdSchema,
    tenantId: common_1.IdSchema,
    customerId: common_1.IdSchema,
    content: zod_1.z.string().min(1).max(500),
    nextAt: zod_1.z.string().nullable(),
    done: zod_1.z.boolean(),
    createdAt: zod_1.z.string(),
});
/** 跟进列表查询：customerId 为空 = 全客户（待办聚合用） */
exports.CustomerFollowupListQuerySchema = zod_1.z.object({
    customerId: common_1.IdSchema.optional(),
});
exports.CreateCustomerFollowupRequestSchema = zod_1.z.object({
    content: zod_1.z.string().min(1, '跟进内容不能为空').max(500),
    nextAt: zod_1.z.string().nullable().optional(),
});
exports.UpdateCustomerFollowupRequestSchema = zod_1.z.object({
    content: zod_1.z.string().min(1).max(500).optional(),
    nextAt: zod_1.z.string().nullable().optional(),
    done: zod_1.z.boolean().optional(),
});
/** 余额流水：充值 topup / 余额支付 consume */
exports.BalanceTransactionKindSchema = zod_1.z.enum(['topup', 'consume']);
exports.BalanceTransactionSchema = zod_1.z.object({
    id: common_1.IdSchema,
    tenantId: common_1.IdSchema,
    customerId: common_1.IdSchema,
    kind: exports.BalanceTransactionKindSchema,
    amount: common_1.MoneySchema,
    balanceAfter: common_1.MoneySchema,
    remark: zod_1.z.string().nullable(),
    createdAt: zod_1.z.string(),
});
/** 充值：金额为分，必须 >0 */
exports.TopupRequestSchema = zod_1.z.object({
    amount: common_1.MoneySchema.refine((m) => m.amount > 0, '充值金额必须大于 0'),
    remark: zod_1.z.string().max(200).optional(),
});
/** 余额流水列表查询：始终按客户查 */
exports.BalanceTransactionListQuerySchema = zod_1.z.object({
    customerId: common_1.IdSchema,
});
/** 信用额度入参：金额为分，必须 ≥0；null = 不限额，0 = 零额度冻结 */
const CreditLimitInputSchema = common_1.MoneySchema.refine((m) => m.amount >= 0, '信用额度不能为负')
    .nullable()
    .optional();
exports.CreateCustomerRequestSchema = zod_1.z.object({
    code: zod_1.z.string().min(1, '编码不能为空').max(32),
    name: zod_1.z.string().min(1, '名称不能为空').max(64),
    phone: zod_1.z.string().optional(),
    level: exports.CustomerLevelSchema.default('regular'),
    /** 不传或传 null = 不限额 */
    creditLimit: CreditLimitInputSchema,
});
/** 客户编辑：只传要改的字段，编码不可改；creditLimit 传 null = 改回不限额，不传 = 不动 */
exports.UpdateCustomerRequestSchema = zod_1.z.object({
    name: zod_1.z.string().min(1).max(64).optional(),
    phone: zod_1.z.string().optional(),
    level: exports.CustomerLevelSchema.optional(),
    enabled: zod_1.z.boolean().optional(),
    creditLimit: CreditLimitInputSchema,
});
exports.CustomerPageSchema = (0, common_1.pageResult)(exports.CustomerSchema);
/**
 * 应收账龄分桶：起算 = 订单 createdAt 自然日（Asia/Shanghai），
 * ageDays = 今天 − 下单日（自然日差，≥0）。
 * within30: 0–30 天，days31to60: 31–60 天，days61to90: 61–90 天，over90: ≥91 天。
 * 账龄只统计 unsettled>0 且 confirmed/paid/fulfilled 的订单（草稿不进账龄）。
 */
exports.ReceivableAgingBucketSchema = zod_1.z.enum([
    'within30',
    'days31to60',
    'days61to90',
    'over90',
]);
/** 四个账龄桶的未核销金额（分）；四桶之和 = receivableTotal */
exports.AgingBucketsSchema = zod_1.z.object({
    within30: common_1.MoneySchema,
    days31to60: common_1.MoneySchema,
    days61to90: common_1.MoneySchema,
    over90: common_1.MoneySchema,
});
/**
 * 客户应收账龄行（GET finance/receivable-aging）：
 * - creditUsed（已用额度）= draft/confirmed/paid/fulfilled 订单 unsettled 之和
 *   （含草稿：建单即占额度、取消自动释放；与财务应收的区别仅在含 draft）；
 * - receivableTotal（当前应收）= confirmed/paid/fulfilled 订单 unsettled 之和
 *   （与应收明细同口径；单订单 unsettled = 净应收（总额−退款 floor 0）− 已核销，
 *   2026-12-07 分界前 paid/fulfilled 且无核销的旧单 unsettled=0）；
 * - overLimit = creditLimit 非 null 且 creditUsed > creditLimit；
 * - oldestDays / orderCount 只看账龄口径订单（unsettled>0 且 confirmed/paid/fulfilled），
 *   无此类订单时 oldestDays=0、orderCount=0。
 * 列表只列 receivableTotal>0 或 overLimit 的客户，无应收且未超额度的客户不列。
 */
exports.CustomerReceivableAgingRowSchema = zod_1.z.object({
    customerId: common_1.IdSchema,
    customerCode: zod_1.z.string(),
    customerName: zod_1.z.string(),
    creditLimit: common_1.MoneySchema.nullable(),
    creditUsed: common_1.MoneySchema,
    overLimit: zod_1.z.boolean(),
    receivableTotal: common_1.MoneySchema,
    oldestDays: zod_1.z.number().int().min(0),
    orderCount: zod_1.z.number().int().min(0),
    buckets: exports.AgingBucketsSchema,
});
exports.CustomerReceivableAgingPageSchema = (0, common_1.pageResult)(exports.CustomerReceivableAgingRowSchema);
/**
 * 单客户信用汇总（GET customers/:id/credit-summary）：
 * 口径与 CustomerReceivableAgingRowSchema 一致；creditAvailable 不限额时为 null，
 * 否则 max(0, creditLimit − creditUsed)。
 * orders 明细 = 占额度且 unsettled>0 的订单（draft/confirmed/paid/fulfilled，
 * 含草稿以便看清 creditUsed 与 receivableTotal 的差额来源），按 ageDays 降序；
 * 其中 buckets / oldestDays / receivableTotal 仍只计 confirmed/paid/fulfilled。
 * settled = 已核销（上限净应收，分界前旧单按旧口径 settled=净应收），
 * unsettled = 净应收 − settled，total = 订单总额。
 */
exports.CustomerCreditSummarySchema = zod_1.z.object({
    customerId: common_1.IdSchema,
    creditLimit: common_1.MoneySchema.nullable(),
    creditUsed: common_1.MoneySchema,
    creditAvailable: common_1.MoneySchema.nullable(),
    receivableTotal: common_1.MoneySchema,
    overLimit: zod_1.z.boolean(),
    oldestDays: zod_1.z.number().int().min(0),
    buckets: exports.AgingBucketsSchema,
    orders: zod_1.z.array(zod_1.z.object({
        orderId: common_1.IdSchema,
        orderNo: zod_1.z.string(),
        status: sales_1.OrderStatusSchema,
        createdAt: zod_1.z.string(),
        ageDays: zod_1.z.number().int().min(0),
        total: common_1.MoneySchema,
        settled: common_1.MoneySchema,
        unsettled: common_1.MoneySchema,
        bucket: exports.ReceivableAgingBucketSchema,
    })),
});
