import { z } from 'zod';
import { IdSchema, MoneySchema, PageQueryParamsSchema, pageResult } from './common';

/**
 * 总账凭证（会计凭证）契约：科目表为只读常量（唯一真源，不落库、不提供增删改），
 * 业务单据确认 / 履约 / 入库等事件由 api 在同一事务内自动生成已记账凭证，
 * 手工凭证走 draft -> approved -> posted（或 draft / approved -> voided）。
 * 金额一律最小货币单位（分）整数，借贷分列、恰一侧大于 0。
 */

/** 科目类别：资产 / 负债 / 所有者权益 / 收入 / 费用 */
export const AccountCategorySchema = z.enum(['asset', 'liability', 'equity', 'revenue', 'expense']);
export type AccountCategory = z.infer<typeof AccountCategorySchema>;

/** 科目余额方向：借方 / 贷方（余额表期末余额正常落该方向一侧） */
export const AccountDirectionSchema = z.enum(['debit', 'credit']);
export type AccountDirection = z.infer<typeof AccountDirectionSchema>;

export const AccountSchema = z.object({
  code: z.string().min(1).max(16),
  name: z.string().min(1).max(64),
  category: AccountCategorySchema,
  direction: AccountDirectionSchema,
});
export type Account = z.infer<typeof AccountSchema>;

/**
 * 只读科目表（唯一真源）：演示规模只设业务实际用到的 12 个科目。
 * 2221 应交税费 / 4001 实收资本 / 6602 管理费用当前无自动分录，
 * 留给手工凭证（如计提税费、股东投入、费用报销）使用。
 * 发票开具 / 作废不生成凭证：无税额拆分、收入已在销售履约时确认。
 */
export const ACCOUNT_CATALOG: readonly Account[] = [
  { code: '1001', name: '库存现金', category: 'asset', direction: 'debit' },
  { code: '1002', name: '银行存款', category: 'asset', direction: 'debit' },
  { code: '1122', name: '应收账款', category: 'asset', direction: 'debit' },
  { code: '1123', name: '预付账款', category: 'asset', direction: 'debit' },
  { code: '1405', name: '库存商品', category: 'asset', direction: 'debit' },
  { code: '2202', name: '应付账款', category: 'liability', direction: 'credit' },
  { code: '2203', name: '预收账款', category: 'liability', direction: 'credit' },
  { code: '2221', name: '应交税费', category: 'liability', direction: 'credit' },
  { code: '4001', name: '实收资本', category: 'equity', direction: 'credit' },
  { code: '5001', name: '主营业务收入', category: 'revenue', direction: 'credit' },
  { code: '5401', name: '主营业务成本', category: 'expense', direction: 'debit' },
  { code: '6602', name: '管理费用', category: 'expense', direction: 'debit' },
];

/** 凭证状态：草稿 -> 已审核 -> 已记账；草稿 / 已审核可作废；已记账只能红冲、不可作废 */
export const VoucherStatusSchema = z.enum(['draft', 'approved', 'posted', 'voided']);
export type VoucherStatus = z.infer<typeof VoucherStatusSchema>;

/** 显式状态机：posted / voided 为终态（红冲是另建反向凭证，不改原凭证状态） */
export const VOUCHER_TRANSITIONS: Record<VoucherStatus, readonly VoucherStatus[]> = {
  draft: ['approved', 'voided'],
  approved: ['posted', 'voided'],
  posted: [],
  voided: [],
};

/**
 * 凭证来源：自动凭证按业务单据类型记，手工凭证 manual，
 * 红冲凭证 reversal（sourceId 指向被红冲的原凭证）。
 */
export const VoucherSourceTypeSchema = z.enum([
  'sales_order',
  'receipt_voucher',
  'purchase_receipt',
  'payment_voucher',
  'rma_refund',
  'customer_topup',
  'manual',
  'reversal',
]);
export type VoucherSourceType = z.infer<typeof VoucherSourceTypeSchema>;

/** 分录行：accountName 为生成时科目名快照；借贷恰一侧大于 0、另一侧为 0 */
export const VoucherLineSchema = z.object({
  id: IdSchema,
  accountCode: z.string().min(1).max(16),
  accountName: z.string().min(1).max(64),
  debit: MoneySchema,
  credit: MoneySchema,
  summary: z.string().max(200).optional(),
});
export type VoucherLine = z.infer<typeof VoucherLineSchema>;

/**
 * 会计凭证：totalDebit / totalCredit 为分录行派生合计，恒相等（借贷平衡）。
 * sourceId / sourceNo / sourceEvent 三者组成自动凭证的幂等键
 * （如 receipt_voucher + 收款单 id + 'confirm' / 'allocate:{核销记录id}'）；
 * 手工凭证三者均为 null，红冲凭证 sourceEvent 为 null。
 * reversalOfId 指向被红冲的原凭证，reversedById 指向红冲本凭证的反向凭证。
 */
export const AccountingVoucherSchema = z.object({
  id: IdSchema,
  tenantId: IdSchema,
  voucherNo: z.string().min(1).max(64),
  /** 凭证日期 YYYY-MM-DD（租户时区 Asia/Shanghai 自然日） */
  voucherDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  summary: z.string().min(1).max(200),
  sourceType: VoucherSourceTypeSchema,
  sourceId: IdSchema.nullable(),
  sourceNo: z.string().max(64).nullable(),
  sourceEvent: z.string().max(128).nullable(),
  status: VoucherStatusSchema,
  lines: z.array(VoucherLineSchema),
  totalDebit: MoneySchema,
  totalCredit: MoneySchema,
  /** 制单人：自动凭证为 'system'，手工凭证为登录账号名 */
  maker: z.string().min(1).max(64),
  approver: z.string().max(64).nullable(),
  poster: z.string().max(64).nullable(),
  reversalOfId: IdSchema.nullable(),
  reversedById: IdSchema.nullable(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});
export type AccountingVoucher = z.infer<typeof AccountingVoucherSchema>;

export const AccountingVoucherPageSchema = pageResult(AccountingVoucherSchema);
export type AccountingVoucherPage = z.infer<typeof AccountingVoucherPageSchema>;

/**
 * 手工凭证建单（POST /finance/vouchers）：生成草稿，科目须在科目表内（服务端校验）。
 * 每行借贷恰一侧大于 0；借贷合计相等且大于 0；至少两行。
 * voucherDate 缺省为租户时区今天（服务端填充）。
 */
export const CreateVoucherRequestSchema = z
  .object({
    voucherDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, '凭证日期须为 YYYY-MM-DD')
      .optional(),
    summary: z.string().min(1, '摘要不能为空').max(200),
    lines: z
      .array(
        z.object({
          accountCode: z.string().min(1).max(16),
          debit: MoneySchema,
          credit: MoneySchema,
          summary: z.string().max(200).optional(),
        }),
      )
      .min(2, '凭证至少两行分录'),
  })
  .superRefine((v, ctx) => {
    let totalDebit = 0;
    let totalCredit = 0;
    v.lines.forEach((line, i) => {
      const debitPositive = line.debit.amount > 0;
      const creditPositive = line.credit.amount > 0;
      if (debitPositive === creditPositive) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: '每行分录借贷恰一侧大于 0',
          path: ['lines', i],
        });
      }
      totalDebit += line.debit.amount;
      totalCredit += line.credit.amount;
    });
    if (totalDebit !== totalCredit || totalDebit <= 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: '借贷合计须相等且大于 0',
        path: ['lines'],
      });
    }
  });
export type CreateVoucherRequest = z.infer<typeof CreateVoucherRequestSchema>;

/**
 * PATCH /finance/vouchers/:id 的 body：审核 / 记账 / 作废共用一个 PATCH（RESTful）。
 * status 不接受 draft——草稿是建单初始状态，不可回退。
 */
export const UpdateVoucherRequestSchema = z.object({
  status: z.enum(['approved', 'posted', 'voided']),
});
export type UpdateVoucherRequest = z.infer<typeof UpdateVoucherRequestSchema>;

/** 红冲（POST /finance/vouchers/:id/reversals）：摘要缺省为「红冲 {原凭证号} {原摘要}」 */
export const CreateVoucherReversalRequestSchema = z.object({
  summary: z.string().min(1).max(200).optional(),
});
export type CreateVoucherReversalRequest = z.infer<typeof CreateVoucherReversalRequestSchema>;

/** 凭证列表查询：分页 + search（凭证号 / 摘要 / 来源单号子串）+ 状态 / 来源类型过滤 */
export const VoucherListQuerySchema = PageQueryParamsSchema.extend({
  status: VoucherStatusSchema.optional(),
  sourceType: VoucherSourceTypeSchema.optional(),
});
export type VoucherListQuery = z.infer<typeof VoucherListQuerySchema>;

/**
 * 科目余额表行：只计已记账（posted）凭证。
 * opening* 为期初余额（净额落借 / 贷一侧，另一侧 0）；
 * period* 为本期借 / 贷发生额（毛额）；closing* 为期末余额（净额落一侧）。
 */
export const AccountBalanceRowSchema = z.object({
  accountCode: z.string().min(1).max(16),
  accountName: z.string().min(1).max(64),
  category: AccountCategorySchema,
  direction: AccountDirectionSchema,
  openingDebit: MoneySchema,
  openingCredit: MoneySchema,
  periodDebit: MoneySchema,
  periodCredit: MoneySchema,
  closingDebit: MoneySchema,
  closingCredit: MoneySchema,
});
export type AccountBalanceRow = z.infer<typeof AccountBalanceRowSchema>;

/**
 * 科目余额表（GET /finance/account-balances?period=）：
 * period 为 'all'（全部，期初 0）或 'YYYY-MM'（期初 = 该月前累计、本期 = 该月内）；
 * balanced = 本期借方发生合计与贷方发生合计相等（试算平衡）。
 */
export const AccountBalanceReportSchema = z.object({
  period: z.string().min(1).max(16),
  rows: z.array(AccountBalanceRowSchema),
  totalPeriodDebit: MoneySchema,
  totalPeriodCredit: MoneySchema,
  balanced: z.boolean(),
});
export type AccountBalanceReport = z.infer<typeof AccountBalanceReportSchema>;

/**
 * 科目明细账行（GET /finance/accounts/:code/ledger）：
 * 按凭证日期、创建时间升序逐笔滚动余额；balance* 为本笔后余额（净额落一侧）。
 * 只列本期分录，期初余额已含在首行滚动起点里（行外不单独返回）。
 */
export const AccountLedgerRowSchema = z.object({
  voucherId: IdSchema,
  voucherNo: z.string().min(1).max(64),
  voucherDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  summary: z.string().min(1).max(200),
  sourceType: VoucherSourceTypeSchema,
  sourceNo: z.string().max(64).nullable(),
  debit: MoneySchema,
  credit: MoneySchema,
  balanceDebit: MoneySchema,
  balanceCredit: MoneySchema,
});
export type AccountLedgerRow = z.infer<typeof AccountLedgerRowSchema>;

export const AccountLedgerPageSchema = pageResult(AccountLedgerRowSchema);
export type AccountLedgerPage = z.infer<typeof AccountLedgerPageSchema>;
