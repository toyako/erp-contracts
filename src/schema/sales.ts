import { z } from 'zod';
import { IdSchema, MoneySchema, pageResult } from './common';

export const OrderStatusSchema = z.enum([
  'draft',
  'confirmed',
  'paid',
  'fulfilled',
  'cancelled',
]);
export type OrderStatus = z.infer<typeof OrderStatusSchema>;

/** 显式状态机：终态不可回退，见 docs/domain/state-machines.md */
export const ORDER_TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  draft: ['confirmed', 'cancelled'],
  confirmed: ['paid', 'cancelled'],
  /**
   * paid -> confirmed 只可由收款单作废回退：订单仍为 paid、无发货单、
   * 删掉该收款单的核销后累计核销 < 净应收时（见 api 收款单作废逻辑）。
   * 除此之外 paid 只进 fulfilled，不可回退。
   */
  paid: ['fulfilled', 'confirmed'],
  fulfilled: [],
  cancelled: [],
};

export const OrderLineSchema = z.object({
  id: IdSchema,
  skuId: IdSchema,
  quantity: z.number().int().positive(),
  /** 成交价由服务端定价服务写入 */
  unitPrice: MoneySchema,
});
export type OrderLine = z.infer<typeof OrderLineSchema>;

export const SalesOrderSchema = z.object({
  id: IdSchema,
  tenantId: IdSchema,
  orderNo: z.string().min(1).max(64),
  /** 关联客户：可选可空，老数据仍能校验；建单时传了就存，不传为 null */
  customerId: IdSchema.nullable().optional(),
  status: OrderStatusSchema,
  lines: z.array(OrderLineSchema).min(1),
  total: MoneySchema,
  createdAt: z.string().datetime(),
});
export type SalesOrder = z.infer<typeof SalesOrderSchema>;

/** 客户端只传 SKU 与数量，绝不接收金额；customerId 可选，传了则校验客户存在 */
export const CreateOrderRequestSchema = z
  .object({
    customerId: IdSchema.nullable().optional(),
    /** 由报价单转单：行与客户取自报价单本身（见 quotation.ts 转单说明） */
    quotationId: IdSchema.optional(),
    lines: z
      .array(z.object({ skuId: IdSchema, quantity: z.number().int().positive() }))
      .min(1)
      .optional(),
  })
  .superRefine((v, ctx) => {
    if (v.quotationId !== undefined) {
      // 带 quotationId 时行与客户必须缺省，以报价单本身为准
      if (v.lines !== undefined) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: '带 quotationId 时 lines 必须缺省，行取自报价单本身',
          path: ['lines'],
        });
      }
      if (v.customerId !== undefined) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: '带 quotationId 时 customerId 必须缺省，客户取自报价单本身',
          path: ['customerId'],
        });
      }
    } else if (v.lines === undefined) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: '不带 quotationId 时 lines 必填',
        path: ['lines'],
      });
    }
  });
export type CreateOrderRequest = z.infer<typeof CreateOrderRequestSchema>;

/**
 * PATCH /sales/orders/:id 的 body：确认 / 履约 / 取消三个操作共用一个 body（RESTful，
 * 不再为 confirm / fulfill / cancel 各建动作端点与请求 schema）。
 * - status 只接受 confirmed / fulfilled / cancelled——paid 只能由收款单确认/核销的
 *   副作用产生，不可由订单 PATCH 直达；draft 是建单时的初始状态，不可由 PATCH 回到草稿。
 * - 空 body 由本 schema 拒绝；非法流转仍由后端状态机校验（409）。
 */
export const UpdateOrderRequestSchema = z
  .object({
    status: z.enum(['confirmed', 'fulfilled', 'cancelled']).optional(),
  })
  .refine((v) => v.status !== undefined, {
    message: '至少要带 status',
  });
export type UpdateOrderRequest = z.infer<typeof UpdateOrderRequestSchema>;

export const SalesOrderPageSchema = pageResult(SalesOrderSchema);
export type SalesOrderPage = z.infer<typeof SalesOrderPageSchema>;
