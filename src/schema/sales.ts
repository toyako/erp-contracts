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
export const CreateOrderRequestSchema = z.object({
  customerId: IdSchema.nullable().optional(),
  lines: z
    .array(z.object({ skuId: IdSchema, quantity: z.number().int().positive() }))
    .min(1),
});
export type CreateOrderRequest = z.infer<typeof CreateOrderRequestSchema>;

export const SalesOrderPageSchema = pageResult(SalesOrderSchema);
export type SalesOrderPage = z.infer<typeof SalesOrderPageSchema>;
