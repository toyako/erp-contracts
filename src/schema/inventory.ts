import { z } from 'zod';
import { IdSchema, pageResult } from './common';

/** 默认仓库：原型稿里的主仓；新批次（采购/RMA 入库）无指定仓库时落这里 */
export const DEFAULT_LOCATION = '主仓';

export const InventoryLotSchema = z.object({
  id: IdSchema,
  tenantId: IdSchema,
  skuId: IdSchema,
  batchCode: z.string().min(1).max(64),
  /** 仓库/库位：批次归属的物理位置，调拨在不同位置间移动库存 */
  location: z.string().min(1).max(32),
  /** 可被占用的数量 */
  availableQty: z.number().int().nonnegative(),
  /** 已下单未履约、不可再售的数量 */
  reservedQty: z.number().int().nonnegative(),
  totalQty: z.number().int().nonnegative(),
  /** 到期日 YYYY-MM-DD；null = 无期限（存量批次与未填效期的入库批次行为不变，不参与临期/过期统计） */
  expiryDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
});
export type InventoryLot = z.infer<typeof InventoryLotSchema>;

/**
 * 批次更新请求（PATCH /inventory/lots/:id 的 body）：补录/修正到期日。
 * expiryDate 必填：传日期串 = 设为该到期日，传 null = 清除为无期限。
 */
export const UpdateLotRequestSchema = z.object({
  expiryDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
});
export type UpdateLotRequest = z.infer<typeof UpdateLotRequestSchema>;

/** 占用只改状态不改总量，禁止用删除记录表示售出 */
export const ReserveStockRequestSchema = z.object({
  skuId: IdSchema,
  quantity: z.number().int().positive(),
  orderId: IdSchema,
});
export type ReserveStockRequest = z.infer<typeof ReserveStockRequestSchema>;

export const StockMovementSchema = z.object({
  id: IdSchema,
  lotId: IdSchema,
  type: z.enum(['inbound', 'reserve', 'release', 'outbound', 'write_off']),
  quantity: z.number().int().positive(),
  referenceId: IdSchema.optional(),
  createdAt: z.string().datetime(),
});
export type StockMovement = z.infer<typeof StockMovementSchema>;

export const InventoryLotPageSchema = pageResult(InventoryLotSchema);
export type InventoryLotPage = z.infer<typeof InventoryLotPageSchema>;

/**
 * 占用明细：建单时逐批占用一条记录（同一订单行可跨多批/多仓多条），
 * 取消释放回原批、履约扣减原批、盘点超占按后建先释释放——
 * 批次 reservedQty 只是这些 active 记录 remainingQty 的汇总（存量聚合占用除外）。
 */
export const StockReservationStatusSchema = z.enum(['active', 'released', 'consumed']);
export type StockReservationStatus = z.infer<typeof StockReservationStatusSchema>;

export const StockReservationSchema = z.object({
  id: IdSchema,
  tenantId: IdSchema,
  orderId: IdSchema,
  orderNo: z.string().min(1).max(64),
  orderLineId: IdSchema,
  skuId: IdSchema,
  lotId: IdSchema,
  /** 占用时的批次号/仓库快照：批次字段后续变化不回写历史占用 */
  batchCode: z.string().min(1).max(64),
  location: z.string().min(1).max(32),
  /** 原始占用量 */
  quantity: z.number().int().positive(),
  /** 仍占用量：盘点部分释放后小于 quantity；释放/扣减结清后为 0 */
  remainingQty: z.number().int().nonnegative(),
  status: StockReservationStatusSchema,
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  /** 结清时间（released / consumed 时记），active 时为 null */
  closedAt: z.string().datetime().nullable(),
});
export type StockReservation = z.infer<typeof StockReservationSchema>;

export const StockReservationPageSchema = pageResult(StockReservationSchema);
export type StockReservationPage = z.infer<typeof StockReservationPageSchema>;
