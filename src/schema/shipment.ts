import { z } from 'zod';
import { IdSchema, pageResult } from './common';

/** 发货单：draft -> picking -> packed -> shipped -> delivered；draft/picking/packed -> cancelled */
export const ShipmentStatusSchema = z.enum(['draft', 'picking', 'packed', 'shipped', 'delivered', 'cancelled']);
export type ShipmentStatus = z.infer<typeof ShipmentStatusSchema>;

/** 显式状态机：终态不可回退，照抄退货单的做法 */
export const SHIPMENT_TRANSITIONS: Record<ShipmentStatus, readonly ShipmentStatus[]> = {
  draft: ['picking', 'cancelled'],
  picking: ['packed', 'cancelled'],
  packed: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
};

export const ShipmentLineSchema = z.object({
  skuId: IdSchema,
  quantity: z.number().int().positive(),
  /** 拣货时回填：履约扣数的同一批次（findLotBySku 的批次） */
  batchCode: z.string().nullable(),
});
export type ShipmentLine = z.infer<typeof ShipmentLineSchema>;

/** 发货单：一单只针对一个销售订单，行照抄订单行 */
export const ShipmentSchema = z.object({
  id: IdSchema,
  tenantId: IdSchema,
  shipmentNo: z.string(),
  orderId: IdSchema,
  orderNo: z.string(),
  status: ShipmentStatusSchema,
  lines: z.array(ShipmentLineSchema),
  /** 承运商与物流单号：发货时必填 */
  carrier: z.string().nullable(),
  trackingNo: z.string().nullable(),
  createdAt: z.string(),
  shippedAt: z.string().nullable(),
  deliveredAt: z.string().nullable(),
  /**
   * 本次发货联动履约自动生成的会计凭证号：仅发货（PATCH status=shipped 且订单
   * 由 paid 联动履约）的响应填充；订单已履约时凭证早已生成、不填。不落库。
   */
  generatedVoucherNo: z.string().optional(),
});
export type Shipment = z.infer<typeof ShipmentSchema>;

export const CreateShipmentRequestSchema = z.object({
  orderId: IdSchema,
});
export type CreateShipmentRequest = z.infer<typeof CreateShipmentRequestSchema>;

/** 发货字段约束的唯一真源：UpdateShipmentRequestSchema 的 carrier / trackingNo 直接复用本 schema 的 shape，改这里即改 PATCH 校验 */
export const ShipShipmentRequestSchema = z.object({
  carrier: z.string().min(1, '承运商不能为空').max(64),
  trackingNo: z.string().min(1, '物流单号不能为空').max(64),
});
export type ShipShipmentRequest = z.infer<typeof ShipShipmentRequestSchema>;

/**
 * PATCH /shipments/:id 的 body：拣货 / 打包 / 发货 / 送达 / 取消共用一个 body（RESTful）。
 * - status 只接受 picking / packed / shipped / delivered / cancelled——draft 是初始状态，
 *   不可由 PATCH 回到草稿。
 * - status='shipped' 时 carrier 与 trackingNo 均必填（约束复用 ShipShipmentRequestSchema，
 *   各 1–64 字）；
 * - 空 body 由本 schema 拒绝；非法流转仍由后端状态机校验（409）。
 */
export const UpdateShipmentRequestSchema = z
  .object({
    status: z.enum(['picking', 'packed', 'shipped', 'delivered', 'cancelled']).optional(),
    carrier: ShipShipmentRequestSchema.shape.carrier.optional(),
    trackingNo: ShipShipmentRequestSchema.shape.trackingNo.optional(),
  })
  .superRefine((v, ctx) => {
    if (v.status === undefined) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: '至少要带 status',
        path: ['status'],
      });
    }
    if (v.status === 'shipped') {
      if (v.carrier === undefined) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: '承运商不能为空',
          path: ['carrier'],
        });
      }
      if (v.trackingNo === undefined) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: '物流单号不能为空',
          path: ['trackingNo'],
        });
      }
    }
  });
export type UpdateShipmentRequest = z.infer<typeof UpdateShipmentRequestSchema>;

export const ShipmentPageSchema = pageResult(ShipmentSchema);
export type ShipmentPage = z.infer<typeof ShipmentPageSchema>;
