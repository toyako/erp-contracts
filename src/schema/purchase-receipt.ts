import { z } from 'zod';
import { IdSchema, MoneySchema, pageResult } from './common';

/** 入库单状态：posted = 已入库（建单初始态）；voided = 已作废（终态，作废回滚库存见后续逻辑波次） */
export const GoodsReceiptStatusSchema = z.enum(['posted', 'voided']);
export type GoodsReceiptStatus = z.infer<typeof GoodsReceiptStatusSchema>;

/** 采购入库单（GRN）：每次入库动作建一张，记录本次实际收到的行与批次 */
export const GoodsReceiptLineSchema = z.object({
  id: IdSchema,
  skuId: IdSchema,
  quantity: z.number().int().positive(),
  /** 本次入库进的批次（无批次时新建，batchCode = 采购单号；有批次时为既有批次） */
  batchCode: z.string(),
});
export type GoodsReceiptLine = z.infer<typeof GoodsReceiptLineSchema>;

export const GoodsReceiptSchema = z.object({
  id: IdSchema,
  tenantId: IdSchema,
  receiptNo: z.string(),
  purchaseOrderId: IdSchema,
  orderNo: z.string(),
  /** 存量入库单无此字段，解析时默认 posted（与 DB 列默认值同口径） */
  status: GoodsReceiptStatusSchema.default('posted'),
  lines: z.array(GoodsReceiptLineSchema),
  receivedAt: z.string(),
  createdAt: z.string(),
});
export type GoodsReceipt = z.infer<typeof GoodsReceiptSchema>;

export const GoodsReceiptPageSchema = pageResult(GoodsReceiptSchema);
export type GoodsReceiptPage = z.infer<typeof GoodsReceiptPageSchema>;

export const GoodsReceiptListQuerySchema = z.object({
  purchaseOrderId: z.string().uuid().optional(),
});
export type GoodsReceiptListQuery = z.infer<typeof GoodsReceiptListQuerySchema>;

/**
 * PATCH /purchase/receipts/:id 的 body：目前只支持作废 { status: 'voided' }（RESTful，
 * 与其他单据 Update*Request 同款）。posted 是建单初始状态，不可由 PATCH 回到已入库；
 * 是否可作废（库存是否已被占用/出库等）由后端校验，见后续逻辑波次。
 */
export const UpdateGoodsReceiptRequestSchema = z.object({
  status: z.enum(['voided']),
});
export type UpdateGoodsReceiptRequest = z.infer<typeof UpdateGoodsReceiptRequestSchema>;
