import { z } from 'zod';
import { IdSchema, MoneySchema, pageResult } from './common';

/** 供应商（采购上下文） */
export const SupplierSchema = z.object({
  id: IdSchema,
  tenantId: IdSchema,
  code: z.string().min(1),
  name: z.string().min(1),
  contact: z.string().optional(),
  phone: z.string().optional(),
  rating: z.number().int().min(1).max(5),
  enabled: z.boolean(),
});
export type Supplier = z.infer<typeof SupplierSchema>;

export const CreateSupplierRequestSchema = z.object({
  code: z.string().min(1, '编码不能为空'),
  name: z.string().min(1, '名称不能为空'),
  contact: z.string().optional(),
  phone: z.string().optional(),
  rating: z.number().int().min(1).max(5).default(3),
});
export type CreateSupplierRequest = z.infer<typeof CreateSupplierRequestSchema>;

/** 供应商编辑：只传要改的字段，编码不可改 */
export const UpdateSupplierRequestSchema = z.object({
  name: z.string().min(1).optional(),
  contact: z.string().optional(),
  phone: z.string().optional(),
  rating: z.number().int().min(1).max(5).optional(),
  enabled: z.boolean().optional(),
});
export type UpdateSupplierRequest = z.infer<typeof UpdateSupplierRequestSchema>;

/** 采购订单：draft -> submitted（待审核） -> approved（已审核） -> received / 部分入库 / cancelled；驳回为终态 */
export const PurchaseOrderStatusSchema = z.enum(['draft', 'submitted', 'approved', 'partially_received', 'received', 'rejected', 'cancelled']);
export type PurchaseOrderStatus = z.infer<typeof PurchaseOrderStatusSchema>;

/** 显式状态机：终态不可回退，照抄销售订单的做法；rejected 沿用退货单/调拨单的终态口径 */
export const PURCHASE_ORDER_TRANSITIONS: Record<PurchaseOrderStatus, readonly PurchaseOrderStatus[]> = {
  draft: ['submitted', 'cancelled'],
  submitted: ['approved', 'rejected', 'cancelled'],
  approved: ['partially_received', 'received', 'cancelled'],
  partially_received: ['received', 'cancelled'],
  received: [],
  rejected: [],
  cancelled: [],
};

export const PurchaseOrderLineSchema = z.object({
  id: IdSchema,
  skuId: IdSchema,
  quantity: z.number().int().positive(),
  unitPrice: MoneySchema,
  /** 已收数量（分批入库累加），默认 0 */
  receivedQty: z.number().int().nonnegative(),
});
export type PurchaseOrderLine = z.infer<typeof PurchaseOrderLineSchema>;

export const PurchaseOrderSchema = z.object({
  id: IdSchema,
  tenantId: IdSchema,
  orderNo: z.string(),
  supplierId: IdSchema,
  status: PurchaseOrderStatusSchema,
  lines: z.array(PurchaseOrderLineSchema),
  total: MoneySchema,
  /** 驳回原因（仅 rejected 时有值） */
  rejectReason: z.string().nullable(),
  createdAt: z.string(),
});
export type PurchaseOrder = z.infer<typeof PurchaseOrderSchema>;

export const CreatePurchaseOrderRequestSchema = z.object({
  supplierId: IdSchema,
  lines: z
    .array(
      z.object({
        skuId: IdSchema,
        quantity: z.number().int().positive(),
      }),
    )
    .min(1, '至少一行明细'),
});
export type CreatePurchaseOrderRequest = z.infer<typeof CreatePurchaseOrderRequestSchema>;

export const PurchaseOrderPageSchema = pageResult(PurchaseOrderSchema);
export type PurchaseOrderPage = z.infer<typeof PurchaseOrderPageSchema>;

/** 驳回请求：原因必填（空原因 400），沿用退货单拒绝原因的做法 */
export const RejectPurchaseOrderRequestSchema = z.object({
  reason: z.string().min(1, '驳回原因不能为空').max(256),
});
export type RejectPurchaseOrderRequest = z.infer<typeof RejectPurchaseOrderRequestSchema>;

/**
 * PATCH /purchase/orders/:id 的 body：提交 / 审核 / 驳回 / 取消共用一个 body（RESTful）。
 * - status 只接受 submitted / approved / rejected / cancelled——partially_received /
 *   received 只能由入库派生，不可由 PATCH 直达；draft 是初始状态，不可由 PATCH 回到草稿。
 * - status='rejected' 时 reason 必填（约束复用 RejectPurchaseOrderRequestSchema，1–256 字）；
 * - 空 body 由本 schema 拒绝；非法流转仍由后端状态机校验（409）。
 */
export const UpdatePurchaseOrderRequestSchema = z
  .object({
    status: z.enum(['submitted', 'approved', 'rejected', 'cancelled']).optional(),
    reason: z.string().min(1, '驳回原因不能为空').max(256).optional(),
    /** 审批意见：status='approved' 且命中多级审批时记入审批记录（可选） */
    comment: z.string().min(1).max(500).optional(),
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
        message: '驳回原因不能为空',
        path: ['reason'],
      });
    }
  });
export type UpdatePurchaseOrderRequest = z.infer<typeof UpdatePurchaseOrderRequestSchema>;

/**
 * 入库请求（POST /purchase/receipts 的 body）：purchaseOrderId 必填，指明入库针对哪张采购单；
 * lines 缺省 = 整单收完（老行为，兼容冒烟与旧调用）；
 * 传 lines = 按行收指定数量（每行须 >0 且 ≤ 剩余量）。
 * 行上 expiryDate 可选：入库批次的到期日 YYYY-MM-DD，不填或传 null = 无期限。
 */
export const ReceivePurchaseOrderRequestSchema = z.object({
  purchaseOrderId: IdSchema,
  lines: z
    .array(
      z.object({
        skuId: IdSchema,
        quantity: z.number().int().positive(),
        expiryDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
      }),
    )
    .min(1)
    .optional(),
});
export type ReceivePurchaseOrderRequest = z.infer<typeof ReceivePurchaseOrderRequestSchema>;
