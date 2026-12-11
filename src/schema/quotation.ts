import { z } from 'zod';
import { IdSchema, MoneySchema, pageResult } from './common';

export const QuotationStatusSchema = z.enum(['draft', 'sent', 'confirmed', 'expired']);
export type QuotationStatus = z.infer<typeof QuotationStatusSchema>;

/**
 * 报价状态机：草稿 → 已发送 → 已确认 / 已失效。
 * - 发送：draft → sent；确认：sent → confirmed（客户接受报价，尚未转单时也可先确认）；
 * - 失效只是状态，不删数据；confirmed / expired 为终态。
 * - 转订单：sent 或 confirmed 且未转过单时可转，转后状态为 confirmed 并记 convertedOrderId；
 *   已转过单的再转要拒绝（幂等，见 api quotation.service.ts）。
 */
export const QUOTATION_TRANSITIONS: Record<QuotationStatus, readonly QuotationStatus[]> = {
  draft: ['sent', 'expired'],
  sent: ['confirmed', 'expired'],
  confirmed: [],
  expired: [],
};

export const QuotationLineSchema = z.object({
  id: IdSchema,
  skuId: IdSchema,
  quantity: z.number().int().positive(),
  /** 报价行价由服务端按阶梯价解析写入（与销售订单同口径） */
  unitPrice: MoneySchema,
});
export type QuotationLine = z.infer<typeof QuotationLineSchema>;

export const QuotationSchema = z.object({
  id: IdSchema,
  tenantId: IdSchema,
  quotationNo: z.string().min(1).max(64),
  /** 关联客户：可选可空，建报价时传了就存，不传为 null（与销售订单同口径） */
  customerId: IdSchema.nullable().optional(),
  status: QuotationStatusSchema,
  lines: z.array(QuotationLineSchema).min(1),
  total: MoneySchema,
  /** 转成的销售订单 id；null = 未转过单，转单幂等靠它判定 */
  convertedOrderId: IdSchema.nullable().optional(),
  /** 转成的销售订单号：服务端派生填充（按 convertedOrderId 查单号），未转单时不填 */
  convertedOrderNo: z.string().min(1).max(64).nullable().optional(),
  createdAt: z.string().datetime(),
});
export type Quotation = z.infer<typeof QuotationSchema>;

/** 客户端只传客户与 SKU、数量，绝不接收金额；行价由服务端按阶梯价解析 */
export const CreateQuotationRequestSchema = z.object({
  customerId: IdSchema.nullable().optional(),
  lines: z
    .array(z.object({ skuId: IdSchema, quantity: z.number().int().positive() }))
    .min(1),
});
export type CreateQuotationRequest = z.infer<typeof CreateQuotationRequestSchema>;

/** 草稿报价可改客户与行；行价重算；报价不占库存，改行不碰库存 */
export const UpdateQuotationRequestSchema = z
  .object({
    customerId: IdSchema.nullable().optional(),
    lines: z
      .array(z.object({ skuId: IdSchema, quantity: z.number().int().positive() }))
      .min(1)
      .optional(),
    /** PATCH /sales/quotations/:id 的目标状态：发送 / 确认 / 失效，与改行共用一个 body */
    status: z.enum(['sent', 'confirmed', 'expired']).optional(),
  })
  .superRefine((v, ctx) => {
    // 改状态与改客户/行互斥：同传拒绝
    if (v.status !== undefined && (v.lines !== undefined || v.customerId !== undefined)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: '改状态时不能同时改客户或行',
        path: ['status'],
      });
    }
    // 空 body 拒绝
    if (v.status === undefined && v.lines === undefined && v.customerId === undefined) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: '至少要带 status、lines 或 customerId 其中之一',
        path: [],
      });
    }
  });
export type UpdateQuotationRequest = z.infer<typeof UpdateQuotationRequestSchema>;

export const QuotationPageSchema = pageResult(QuotationSchema);
export type QuotationPage = z.infer<typeof QuotationPageSchema>;
