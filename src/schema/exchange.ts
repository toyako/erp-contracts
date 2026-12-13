import { z } from 'zod';
import { IdSchema, MoneySchema, pageResult } from './common';

/** 换货：requested -> approved -> received -> exchanged；requested -> rejected；requested/approved/received -> cancelled */
export const ExchangeStatusSchema = z.enum(['requested', 'approved', 'rejected', 'received', 'exchanged', 'cancelled']);
export type ExchangeStatus = z.infer<typeof ExchangeStatusSchema>;

/** 显式状态机：终态不可回退，照抄退货单的做法 */
export const EXCHANGE_TRANSITIONS: Record<ExchangeStatus, readonly ExchangeStatus[]> = {
  requested: ['approved', 'rejected', 'cancelled'],
  approved: ['received', 'cancelled'],
  rejected: [],
  received: ['exchanged', 'cancelled'],
  exchanged: [],
  cancelled: [],
};

/** 换货单：一次换货只针对一个订单里一个退货 SKU + 一个换入 SKU 的数量，多 SKU 分多单申请 */
export const ExchangeSchema = z.object({
  id: IdSchema,
  tenantId: IdSchema,
  exchangeNo: z.string(),
  orderId: IdSchema,
  returnSkuId: IdSchema,
  returnQty: z.number().int().positive(),
  exchangeSkuId: IdSchema,
  exchangeQty: z.number().int().positive(),
  /** 差价由服务端按“换入价 − 退货价”算：正数=客户补差价，负数=应退差价；只记数，不走真实支付 */
  diffAmount: MoneySchema.nullable(),
  status: ExchangeStatusSchema,
  /** 拒绝原因：仅 rejected 状态下有值，由审核人在拒绝时填写 */
  rejectReason: z.string().nullable(),
  createdAt: z.string(),
  receivedAt: z.string().nullable(),
  exchangedAt: z.string().nullable(),
});
export type Exchange = z.infer<typeof ExchangeSchema>;

/** 拒绝原因约束的唯一真源（1–200 字，落库到 rejectReason）：UpdateExchangeRequestSchema 的 reason 字段直接复用本 schema 的 shape，改这里即改 PATCH 校验 */
export const RejectExchangeRequestSchema = z.object({
  reason: z.string().min(1, '拒绝原因不能为空').max(200, '拒绝原因最多 200 字'),
});
export type RejectExchangeRequest = z.infer<typeof RejectExchangeRequestSchema>;

/**
 * PATCH /sales/exchanges/:id 的 body：审核 / 驳回 / 收货 / 换货 / 取消共用一个 body（RESTful）。
 * - status 只接受 approved / rejected / received / exchanged / cancelled——requested 是
 *   初始状态，不可由 PATCH 回到。
 * - status='rejected' 时 reason 必填（约束复用 RejectExchangeRequestSchema，1–200 字）；
 * - 空 body 由本 schema 拒绝；非法流转仍由后端状态机校验（409）。
 */
export const UpdateExchangeRequestSchema = z
  .object({
    status: z.enum(['approved', 'rejected', 'received', 'exchanged', 'cancelled']).optional(),
    reason: RejectExchangeRequestSchema.shape.reason.optional(),
  })
  .superRefine((v, ctx) => {
    if (v.status === undefined) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: '至少要带 status',
        path: ['status'],
      });
    }
    if (v.status === 'rejected' && v.reason === undefined) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: '拒绝原因不能为空',
        path: ['reason'],
      });
    }
  });
export type UpdateExchangeRequest = z.infer<typeof UpdateExchangeRequestSchema>;

export const CreateExchangeRequestSchema = z.object({
  orderId: IdSchema,
  returnSkuId: IdSchema,
  returnQty: z.number().int().positive(),
  exchangeSkuId: IdSchema,
  exchangeQty: z.number().int().positive(),
});
export type CreateExchangeRequest = z.infer<typeof CreateExchangeRequestSchema>;

export const ExchangePageSchema = pageResult(ExchangeSchema);
export type ExchangePage = z.infer<typeof ExchangePageSchema>;
