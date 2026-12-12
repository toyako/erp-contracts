import { z } from 'zod';
import { IdSchema, MoneySchema, pageResult } from './common';
import { OrderStatusSchema } from './sales';

/** 客户等级：普通 / VIP */
export const CustomerLevelSchema = z.enum(['regular', 'vip']);
export type CustomerLevel = z.infer<typeof CustomerLevelSchema>;

/**
 * 客户档案：totalSpent 为服务端计算的只读字段（全部非 cancelled 订单金额之和）；
 * balance 为预存款余额（充值/余额支付改动，不走 PATCH）；
 * creditLimit 为信用额度：null = 不限额（建单不校验），0 = 零额度冻结（任何金额 >0 的新单都被拦）。
 * 已用额度口径见 CustomerCreditSummarySchema 注释。
 */
export const CustomerSchema = z.object({
  id: IdSchema,
  tenantId: IdSchema,
  code: z.string().min(1).max(32),
  name: z.string().min(1).max(64),
  phone: z.string().nullable(),
  level: CustomerLevelSchema,
  enabled: z.boolean(),
  totalSpent: MoneySchema,
  balance: MoneySchema,
  creditLimit: MoneySchema.nullable(),
  createdAt: z.string(),
});
export type Customer = z.infer<typeof CustomerSchema>;

/** 等级规则：累计消费达到 minSpent 即升到该等级；取满足条件的最高等级 */
export const LevelRuleSchema = z.object({
  id: IdSchema,
  tenantId: IdSchema,
  level: CustomerLevelSchema,
  minSpent: MoneySchema,
});
export type LevelRule = z.infer<typeof LevelRuleSchema>;

/** 改等级门槛：金额为分，必须 ≥0 */
export const UpdateLevelRuleRequestSchema = z.object({
  minSpent: MoneySchema.refine((m) => m.amount >= 0, '门槛金额不能为负'),
});
export type UpdateLevelRuleRequest = z.infer<typeof UpdateLevelRuleRequestSchema>;

/** 客户跟进记录：nextAt 到期未完成会进待办 */
export const CustomerFollowupSchema = z.object({
  id: IdSchema,
  tenantId: IdSchema,
  customerId: IdSchema,
  content: z.string().min(1).max(500),
  nextAt: z.string().nullable(),
  done: z.boolean(),
  createdAt: z.string(),
});
export type CustomerFollowup = z.infer<typeof CustomerFollowupSchema>;

/** 跟进列表查询：customerId 为空 = 全客户（待办聚合用） */
export const CustomerFollowupListQuerySchema = z.object({
  customerId: IdSchema.optional(),
});
export type CustomerFollowupListQuery = z.infer<typeof CustomerFollowupListQuerySchema>;

export const CreateCustomerFollowupRequestSchema = z.object({
  content: z.string().min(1, '跟进内容不能为空').max(500),
  nextAt: z.string().nullable().optional(),
});
export type CreateCustomerFollowupRequest = z.infer<typeof CreateCustomerFollowupRequestSchema>;

export const UpdateCustomerFollowupRequestSchema = z.object({
  content: z.string().min(1).max(500).optional(),
  nextAt: z.string().nullable().optional(),
  done: z.boolean().optional(),
});
export type UpdateCustomerFollowupRequest = z.infer<typeof UpdateCustomerFollowupRequestSchema>;

/** 余额流水：充值 topup / 余额支付 consume */
export const BalanceTransactionKindSchema = z.enum(['topup', 'consume']);
export type BalanceTransactionKind = z.infer<typeof BalanceTransactionKindSchema>;

export const BalanceTransactionSchema = z.object({
  id: IdSchema,
  tenantId: IdSchema,
  customerId: IdSchema,
  kind: BalanceTransactionKindSchema,
  amount: MoneySchema,
  balanceAfter: MoneySchema,
  remark: z.string().nullable(),
  createdAt: z.string(),
});
export type BalanceTransaction = z.infer<typeof BalanceTransactionSchema>;

/** 充值：金额为分，必须 >0 */
export const TopupRequestSchema = z.object({
  amount: MoneySchema.refine((m) => m.amount > 0, '充值金额必须大于 0'),
  remark: z.string().max(200).optional(),
});
export type TopupRequest = z.infer<typeof TopupRequestSchema>;

/** 余额流水列表查询：始终按客户查 */
export const BalanceTransactionListQuerySchema = z.object({
  customerId: IdSchema,
});
export type BalanceTransactionListQuery = z.infer<typeof BalanceTransactionListQuerySchema>;

/** 信用额度入参：金额为分，必须 ≥0；null = 不限额，0 = 零额度冻结 */
const CreditLimitInputSchema = MoneySchema.refine(
  (m) => m.amount >= 0,
  '信用额度不能为负',
)
  .nullable()
  .optional();

export const CreateCustomerRequestSchema = z.object({
  code: z.string().min(1, '编码不能为空').max(32),
  name: z.string().min(1, '名称不能为空').max(64),
  phone: z.string().optional(),
  level: CustomerLevelSchema.default('regular'),
  /** 不传或传 null = 不限额 */
  creditLimit: CreditLimitInputSchema,
});
/** 客户端可省 level（默认 regular）：用 z.input 而非 z.infer，否则省略 level 的调用方通不过类型检查 */
export type CreateCustomerRequest = z.input<typeof CreateCustomerRequestSchema>;

/** 客户编辑：只传要改的字段，编码不可改；creditLimit 传 null = 改回不限额，不传 = 不动 */
export const UpdateCustomerRequestSchema = z.object({
  name: z.string().min(1).max(64).optional(),
  phone: z.string().optional(),
  level: CustomerLevelSchema.optional(),
  enabled: z.boolean().optional(),
  creditLimit: CreditLimitInputSchema,
});
export type UpdateCustomerRequest = z.infer<typeof UpdateCustomerRequestSchema>;

export const CustomerPageSchema = pageResult(CustomerSchema);
export type CustomerPage = z.infer<typeof CustomerPageSchema>;

/**
 * 应收账龄分桶：起算 = 订单 createdAt 自然日（Asia/Shanghai），
 * ageDays = 今天 − 下单日（自然日差，≥0）。
 * within30: 0–30 天，days31to60: 31–60 天，days61to90: 61–90 天，over90: ≥91 天。
 * 账龄只统计 unsettled>0 且 confirmed/paid/fulfilled 的订单（草稿不进账龄）。
 */
export const ReceivableAgingBucketSchema = z.enum([
  'within30',
  'days31to60',
  'days61to90',
  'over90',
]);
export type ReceivableAgingBucket = z.infer<typeof ReceivableAgingBucketSchema>;

/** 四个账龄桶的未核销金额（分）；四桶之和 = receivableTotal */
export const AgingBucketsSchema = z.object({
  within30: MoneySchema,
  days31to60: MoneySchema,
  days61to90: MoneySchema,
  over90: MoneySchema,
});
export type AgingBuckets = z.infer<typeof AgingBucketsSchema>;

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
export const CustomerReceivableAgingRowSchema = z.object({
  customerId: IdSchema,
  customerCode: z.string(),
  customerName: z.string(),
  creditLimit: MoneySchema.nullable(),
  creditUsed: MoneySchema,
  overLimit: z.boolean(),
  receivableTotal: MoneySchema,
  oldestDays: z.number().int().min(0),
  orderCount: z.number().int().min(0),
  buckets: AgingBucketsSchema,
});
export type CustomerReceivableAgingRow = z.infer<
  typeof CustomerReceivableAgingRowSchema
>;

export const CustomerReceivableAgingPageSchema = pageResult(
  CustomerReceivableAgingRowSchema,
);
export type CustomerReceivableAgingPage = z.infer<
  typeof CustomerReceivableAgingPageSchema
>;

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
export const CustomerCreditSummarySchema = z.object({
  customerId: IdSchema,
  creditLimit: MoneySchema.nullable(),
  creditUsed: MoneySchema,
  creditAvailable: MoneySchema.nullable(),
  receivableTotal: MoneySchema,
  overLimit: z.boolean(),
  oldestDays: z.number().int().min(0),
  buckets: AgingBucketsSchema,
  orders: z.array(
    z.object({
      orderId: IdSchema,
      orderNo: z.string(),
      status: OrderStatusSchema,
      createdAt: z.string(),
      ageDays: z.number().int().min(0),
      total: MoneySchema,
      settled: MoneySchema,
      unsettled: MoneySchema,
      bucket: ReceivableAgingBucketSchema,
    }),
  ),
});
export type CustomerCreditSummary = z.infer<typeof CustomerCreditSummarySchema>;
