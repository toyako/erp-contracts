import { z } from 'zod';
import { IdSchema, pageResult } from './common';

/** 调拨：draft -> submitted -> approved -> completed；提交后可拒绝/取消；rejected 为终态 */
export const TransferStatusSchema = z.enum([
  'draft',
  'submitted',
  'approved',
  'rejected',
  'completed',
  'cancelled',
]);
export type TransferStatus = z.infer<typeof TransferStatusSchema>;

/** 显式状态机：终态不可回退，照抄退货单的做法 */
export const TRANSFER_TRANSITIONS: Record<TransferStatus, readonly TransferStatus[]> = {
  draft: ['submitted', 'cancelled'],
  submitted: ['approved', 'rejected', 'cancelled'],
  approved: ['completed', 'cancelled'],
  rejected: [],
  completed: [],
  cancelled: [],
};

/** 调拨单：在两个仓库/库位之间移动一个 SKU 的库存，数量从源批次扣、往目标批次加 */
export const TransferSchema = z.object({
  id: IdSchema,
  tenantId: IdSchema,
  transferNo: z.string(),
  skuId: IdSchema,
  fromLocation: z.string().min(1).max(32),
  toLocation: z.string().min(1).max(32),
  quantity: z.number().int().positive(),
  status: TransferStatusSchema,
  /** 完成时实际动用的源批次号（FIFO 取批），draft 为 null；流水凭此定位批次 */
  batchCode: z.string().nullable(),
  /** 拒绝原因：仅 rejected 状态下有值，由审核人在拒绝时填写 */
  rejectReason: z.string().nullable(),
  createdAt: z.string(),
  completedAt: z.string().nullable(),
});
export type Transfer = z.infer<typeof TransferSchema>;

/** 拒绝原因约束的唯一真源（1–200 字，落库到 rejectReason）：UpdateTransferRequestSchema 的 reason 字段直接复用本 schema 的 shape，改这里即改 PATCH 校验 */
export const RejectTransferRequestSchema = z.object({
  reason: z.string().min(1, '拒绝原因不能为空').max(200, '拒绝原因最多 200 字'),
});
export type RejectTransferRequest = z.infer<typeof RejectTransferRequestSchema>;

/**
 * PATCH /transfers/:id 的 body：提交 / 审核 / 驳回 / 完成 / 取消共用一个 body（RESTful）。
 * - status 只接受 submitted / approved / rejected / completed / cancelled——draft 是
 *   初始状态，不可由 PATCH 回到草稿。
 * - status='rejected' 时 reason 必填（约束复用 RejectTransferRequestSchema，1–200 字）；
 * - 空 body 由本 schema 拒绝；非法流转仍由后端状态机校验（409）。
 */
export const UpdateTransferRequestSchema = z
  .object({
    status: z.enum(['submitted', 'approved', 'rejected', 'completed', 'cancelled']).optional(),
    reason: RejectTransferRequestSchema.shape.reason.optional(),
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
export type UpdateTransferRequest = z.infer<typeof UpdateTransferRequestSchema>;

export const CreateTransferRequestSchema = z.object({
  skuId: IdSchema,
  fromLocation: z.string().min(1, '源库位不能为空').max(32),
  toLocation: z.string().min(1, '目标库位不能为空').max(32),
  quantity: z.number().int().positive(),
});
export type CreateTransferRequest = z.infer<typeof CreateTransferRequestSchema>;

export const TransferPageSchema = pageResult(TransferSchema);
export type TransferPage = z.infer<typeof TransferPageSchema>;
