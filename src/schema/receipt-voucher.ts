import { z } from 'zod';
import { IdSchema, MoneySchema, pageResult } from './common';

/** 收款方式：银行转账 / 现金 / 余额（余额指客户预存余额抵扣，见余额规则） */
export const ReceiptMethodSchema = z.enum(['bank', 'cash', 'balance']);
export type ReceiptMethod = z.infer<typeof ReceiptMethodSchema>;

/** 收款单：draft -> confirmed -> voided；draft -> voided */
export const ReceiptVoucherStatusSchema = z.enum(['draft', 'confirmed', 'voided']);
export type ReceiptVoucherStatus = z.infer<typeof ReceiptVoucherStatusSchema>;

/**
 * 显式状态机：作废只从草稿或已确认走，由后端控；voided 为终态。
 * 核销不改状态（核销只针对已确认单据，由后端校验），只改 allocatedAmount 派生值。
 */
export const RECEIPT_VOUCHER_TRANSITIONS: Record<ReceiptVoucherStatus, readonly ReceiptVoucherStatus[]> = {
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
export const AllocationDocTypeSchema = z.enum(['receipt', 'payment']);
export type AllocationDocType = z.infer<typeof AllocationDocTypeSchema>;

export const AllocationSchema = z.object({
  id: IdSchema,
  tenantId: IdSchema,
  docType: AllocationDocTypeSchema,
  /** 被核销的单据 id：收款单或付款单的 id */
  docId: IdSchema,
  /** 销售订单或采购订单的 id（按 docType 定） */
  orderId: IdSchema,
  amount: MoneySchema,
  createdAt: z.string().datetime(),
});
export type Allocation = z.infer<typeof AllocationSchema>;

export const AllocationPageSchema = pageResult(AllocationSchema);
export type AllocationPage = z.infer<typeof AllocationPageSchema>;

/**
 * 收款单：一张单可多次核销（部分核销），累计核销不超过单据金额（服务端校验）。
 * - 挂单收款：orderId 有值，customerId 为空时取订单的客户；
 * - 预收：orderId 为空，此时 customerId 必填（建单时校验，见 CreateReceiptVoucherRequestSchema）。
 * - 散客订单可能没客户：customerId 可空。
 */
export const ReceiptVoucherSchema = z.object({
  id: IdSchema,
  tenantId: IdSchema,
  receiptNo: z.string().min(1).max(64),
  /** 关联客户：可选可空，散客订单无客户时为 null */
  customerId: IdSchema.nullable().optional(),
  /** 关联销售订单：预收不挂订单时为 null */
  orderId: IdSchema.nullable().optional(),
  amount: MoneySchema,
  method: ReceiptMethodSchema,
  status: ReceiptVoucherStatusSchema,
  remark: z.string().max(500, '备注最多 500 字').optional(),
  createdAt: z.string().datetime(),
  /** 确认时间：未确认时为 null（写法照抄 invoice.ts 的 issuedAt） */
  confirmedAt: z.string().datetime().nullable(),
  /** 已核销总额：服务端派生填充（按核销记录汇总），未核销时不填 */
  allocatedAmount: MoneySchema.optional(),
  /** 未核销金额 = amount − allocatedAmount：服务端派生填充，未核销时不填 */
  unallocatedAmount: MoneySchema.optional(),
  /**
   * 本次确认自动生成的会计凭证号：仅确认（PATCH status=confirmed）的响应填充，
   * 供前端提示「凭证 记-xxxx 已自动生成」并跳转；列表 / 详情不填，不落库。
   */
  generatedVoucherNo: z.string().optional(),
});
export type ReceiptVoucher = z.infer<typeof ReceiptVoucherSchema>;

/**
 * 建收款单：金额必须大于 0（写法照抄 invoice.ts 的 Money 输入习惯）。
 * 校验规则（服务端执行，建单时校验）：
 * - 无 orderId 时 customerId 必填（预收必须挂客户）；
 * - 有 orderId 时 customerId 为空则取订单的客户。
 */
export const CreateReceiptVoucherRequestSchema = z
  .object({
    customerId: IdSchema.nullable().optional(),
    orderId: IdSchema.nullable().optional(),
    /** 收款金额（分）：必须大于 0 */
    amount: MoneySchema.refine((m) => m.amount > 0, '收款金额必须大于 0'),
    method: ReceiptMethodSchema,
    remark: z.string().max(500, '备注最多 500 字').optional(),
  })
  .superRefine((v, ctx) => {
    if (!v.orderId && !v.customerId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: '预收必须挂客户：无订单时 customerId 必填',
        path: ['customerId'],
      });
    }
  });
export type CreateReceiptVoucherRequest = z.infer<typeof CreateReceiptVoucherRequestSchema>;

/** 核销输入（嵌套在 PATCH body 里）：关联订单 + 本次核销金额，金额必须大于 0 */
export const ReceiptAllocationInputSchema = z.object({
  orderId: IdSchema,
  amount: MoneySchema.refine((m) => m.amount > 0, '核销金额必须大于 0'),
});
export type ReceiptAllocationInput = z.infer<typeof ReceiptAllocationInputSchema>;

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
export const UpdateReceiptVoucherRequestSchema = z
  .object({
    status: z.enum(['confirmed', 'voided']).optional(),
    allocation: ReceiptAllocationInputSchema.optional(),
  })
  .refine((v) => v.status !== undefined || v.allocation !== undefined, {
    message: '至少要带 status 或 allocation 其中之一',
  });
export type UpdateReceiptVoucherRequest = z.infer<typeof UpdateReceiptVoucherRequestSchema>;

export const ReceiptVoucherPageSchema = pageResult(ReceiptVoucherSchema);
export type ReceiptVoucherPage = z.infer<typeof ReceiptVoucherPageSchema>;
