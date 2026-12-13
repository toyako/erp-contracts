import { z } from 'zod';
import { IdSchema, MoneySchema, pageResult } from './common';

/** 售后退货：requested -> approved -> received -> refunded；requested -> rejected；requested/approved -> cancelled */
export const RmaStatusSchema = z.enum(['requested', 'approved', 'rejected', 'received', 'refunded', 'cancelled']);
export type RmaStatus = z.infer<typeof RmaStatusSchema>;

/** 显式状态机：终态不可回退，照抄采购订单的做法 */
export const RMA_TRANSITIONS: Record<RmaStatus, readonly RmaStatus[]> = {
  requested: ['approved', 'rejected', 'cancelled'],
  approved: ['received', 'cancelled'],
  rejected: [],
  received: ['refunded'],
  refunded: [],
  cancelled: [],
};

/** 退货单：一单只针对一个订单里一个 SKU 的数量，多 SKU 分多单申请 */
export const RmaSchema = z.object({
  id: IdSchema,
  tenantId: IdSchema,
  rmaNo: z.string(),
  orderId: IdSchema,
  skuId: IdSchema,
  quantity: z.number().int().positive(),
  reason: z.string().min(1).max(200),
  status: RmaStatusSchema,
  /** 退款金额由服务端按行单价 × 数量算，客户端不传金额 */
  refundAmount: MoneySchema,
  /** 拒绝原因：仅 rejected 状态下有值，由审核人在拒绝时填写 */
  rejectReason: z.string().nullable(),
  createdAt: z.string(),
  receivedAt: z.string().nullable(),
});
export type Rma = z.infer<typeof RmaSchema>;

/** 拒绝原因约束的唯一真源（1–200 字，落库到 rejectReason）：UpdateRmaRequestSchema 的 reason 字段直接复用本 schema 的 shape，改这里即改 PATCH 校验 */
export const RejectRmaRequestSchema = z.object({
  reason: z.string().min(1, '拒绝原因不能为空').max(200, '拒绝原因最多 200 字'),
});
export type RejectRmaRequest = z.infer<typeof RejectRmaRequestSchema>;

/**
 * PATCH /rmas/:id 的 body：审核 / 驳回 / 收货 / 退款 / 取消共用一个 body（RESTful）。
 * - status 只接受 approved / rejected / received / refunded / cancelled——requested 是
 *   初始状态，不可由 PATCH 回到。
 * - status='rejected' 时 reason 必填（约束复用 RejectRmaRequestSchema，1–200 字）；
 * - 空 body 由本 schema 拒绝；非法流转仍由后端状态机校验（409）。
 */
export const UpdateRmaRequestSchema = z
  .object({
    status: z.enum(['approved', 'rejected', 'received', 'refunded', 'cancelled']).optional(),
    reason: RejectRmaRequestSchema.shape.reason.optional(),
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
export type UpdateRmaRequest = z.infer<typeof UpdateRmaRequestSchema>;

export const CreateRmaRequestSchema = z.object({
  orderId: IdSchema,
  skuId: IdSchema,
  quantity: z.number().int().positive(),
  reason: z.string().min(1, '退货原因不能为空').max(200),
});
export type CreateRmaRequest = z.infer<typeof CreateRmaRequestSchema>;

export const RmaPageSchema = pageResult(RmaSchema);
export type RmaPage = z.infer<typeof RmaPageSchema>;
