import { z } from 'zod';
export declare const QuotationStatusSchema: z.ZodEnum<["draft", "sent", "confirmed", "expired"]>;
export type QuotationStatus = z.infer<typeof QuotationStatusSchema>;
/**
 * 报价状态机：草稿 → 已发送 → 已确认 / 已失效。
 * - 发送：draft → sent；确认：sent → confirmed（客户接受报价，尚未转单时也可先确认）；
 * - 失效只是状态，不删数据；confirmed / expired 为终态。
 * - 转订单：sent 或 confirmed 且未转过单时可转，转后状态为 confirmed 并记 convertedOrderId；
 *   已转过单的再转要拒绝（幂等，见 api quotation.service.ts）。
 */
export declare const QUOTATION_TRANSITIONS: Record<QuotationStatus, readonly QuotationStatus[]>;
export declare const QuotationLineSchema: z.ZodObject<{
    id: z.ZodString;
    skuId: z.ZodString;
    quantity: z.ZodNumber;
    /** 报价行价由服务端按阶梯价解析写入（与销售订单同口径） */
    unitPrice: z.ZodObject<{
        amount: z.ZodNumber;
        currency: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        amount: number;
        currency: string;
    }, {
        amount: number;
        currency: string;
    }>;
}, "strip", z.ZodTypeAny, {
    id: string;
    skuId: string;
    quantity: number;
    unitPrice: {
        amount: number;
        currency: string;
    };
}, {
    id: string;
    skuId: string;
    quantity: number;
    unitPrice: {
        amount: number;
        currency: string;
    };
}>;
export type QuotationLine = z.infer<typeof QuotationLineSchema>;
export declare const QuotationSchema: z.ZodObject<{
    id: z.ZodString;
    tenantId: z.ZodString;
    quotationNo: z.ZodString;
    /** 关联客户：可选可空，建报价时传了就存，不传为 null（与销售订单同口径） */
    customerId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    status: z.ZodEnum<["draft", "sent", "confirmed", "expired"]>;
    /** 报价有效期（ISO 时间）：null / 不填 = 不过期（存量报价兼容）；过期判定见后续逻辑波次 */
    validUntil: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    lines: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        skuId: z.ZodString;
        quantity: z.ZodNumber;
        /** 报价行价由服务端按阶梯价解析写入（与销售订单同口径） */
        unitPrice: z.ZodObject<{
            amount: z.ZodNumber;
            currency: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            amount: number;
            currency: string;
        }, {
            amount: number;
            currency: string;
        }>;
    }, "strip", z.ZodTypeAny, {
        id: string;
        skuId: string;
        quantity: number;
        unitPrice: {
            amount: number;
            currency: string;
        };
    }, {
        id: string;
        skuId: string;
        quantity: number;
        unitPrice: {
            amount: number;
            currency: string;
        };
    }>, "many">;
    total: z.ZodObject<{
        amount: z.ZodNumber;
        currency: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        amount: number;
        currency: string;
    }, {
        amount: number;
        currency: string;
    }>;
    /** 转成的销售订单 id；null = 未转过单，转单幂等靠它判定 */
    convertedOrderId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    /** 转成的销售订单号：服务端派生填充（按 convertedOrderId 查单号），未转单时不填 */
    convertedOrderNo: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    createdAt: z.ZodString;
}, "strip", z.ZodTypeAny, {
    status: "draft" | "confirmed" | "sent" | "expired";
    total: {
        amount: number;
        currency: string;
    };
    id: string;
    tenantId: string;
    createdAt: string;
    lines: {
        id: string;
        skuId: string;
        quantity: number;
        unitPrice: {
            amount: number;
            currency: string;
        };
    }[];
    quotationNo: string;
    customerId?: string | null | undefined;
    validUntil?: string | null | undefined;
    convertedOrderId?: string | null | undefined;
    convertedOrderNo?: string | null | undefined;
}, {
    status: "draft" | "confirmed" | "sent" | "expired";
    total: {
        amount: number;
        currency: string;
    };
    id: string;
    tenantId: string;
    createdAt: string;
    lines: {
        id: string;
        skuId: string;
        quantity: number;
        unitPrice: {
            amount: number;
            currency: string;
        };
    }[];
    quotationNo: string;
    customerId?: string | null | undefined;
    validUntil?: string | null | undefined;
    convertedOrderId?: string | null | undefined;
    convertedOrderNo?: string | null | undefined;
}>;
export type Quotation = z.infer<typeof QuotationSchema>;
/** 客户端只传客户与 SKU、数量，绝不接收金额；行价由服务端按阶梯价解析 */
export declare const CreateQuotationRequestSchema: z.ZodObject<{
    customerId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    /** 报价有效期（ISO 时间）：不传或传 null = 不过期 */
    validUntil: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    lines: z.ZodArray<z.ZodObject<{
        skuId: z.ZodString;
        quantity: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        skuId: string;
        quantity: number;
    }, {
        skuId: string;
        quantity: number;
    }>, "many">;
}, "strip", z.ZodTypeAny, {
    lines: {
        skuId: string;
        quantity: number;
    }[];
    customerId?: string | null | undefined;
    validUntil?: string | null | undefined;
}, {
    lines: {
        skuId: string;
        quantity: number;
    }[];
    customerId?: string | null | undefined;
    validUntil?: string | null | undefined;
}>;
export type CreateQuotationRequest = z.infer<typeof CreateQuotationRequestSchema>;
/** 草稿报价可改客户与行；行价重算；报价不占库存，改行不碰库存。
 *  validUntil 可在草稿/已发送/已确认改（过期报价延有效期后再转单），后端校验。 */
export declare const UpdateQuotationRequestSchema: z.ZodEffects<z.ZodObject<{
    customerId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    lines: z.ZodOptional<z.ZodArray<z.ZodObject<{
        skuId: z.ZodString;
        quantity: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        skuId: string;
        quantity: number;
    }, {
        skuId: string;
        quantity: number;
    }>, "many">>;
    /** 改有效期：ISO datetime；传 null 表示不过期 */
    validUntil: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    /** PATCH /sales/quotations/:id 的目标状态：发送 / 确认 / 失效，与改行共用一个 body */
    status: z.ZodOptional<z.ZodEnum<["sent", "confirmed", "expired"]>>;
}, "strip", z.ZodTypeAny, {
    status?: "confirmed" | "sent" | "expired" | undefined;
    customerId?: string | null | undefined;
    lines?: {
        skuId: string;
        quantity: number;
    }[] | undefined;
    validUntil?: string | null | undefined;
}, {
    status?: "confirmed" | "sent" | "expired" | undefined;
    customerId?: string | null | undefined;
    lines?: {
        skuId: string;
        quantity: number;
    }[] | undefined;
    validUntil?: string | null | undefined;
}>, {
    status?: "confirmed" | "sent" | "expired" | undefined;
    customerId?: string | null | undefined;
    lines?: {
        skuId: string;
        quantity: number;
    }[] | undefined;
    validUntil?: string | null | undefined;
}, {
    status?: "confirmed" | "sent" | "expired" | undefined;
    customerId?: string | null | undefined;
    lines?: {
        skuId: string;
        quantity: number;
    }[] | undefined;
    validUntil?: string | null | undefined;
}>;
export type UpdateQuotationRequest = z.infer<typeof UpdateQuotationRequestSchema>;
export declare const QuotationPageSchema: z.ZodObject<{
    items: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        tenantId: z.ZodString;
        quotationNo: z.ZodString;
        /** 关联客户：可选可空，建报价时传了就存，不传为 null（与销售订单同口径） */
        customerId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        status: z.ZodEnum<["draft", "sent", "confirmed", "expired"]>;
        /** 报价有效期（ISO 时间）：null / 不填 = 不过期（存量报价兼容）；过期判定见后续逻辑波次 */
        validUntil: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        lines: z.ZodArray<z.ZodObject<{
            id: z.ZodString;
            skuId: z.ZodString;
            quantity: z.ZodNumber;
            /** 报价行价由服务端按阶梯价解析写入（与销售订单同口径） */
            unitPrice: z.ZodObject<{
                amount: z.ZodNumber;
                currency: z.ZodString;
            }, "strip", z.ZodTypeAny, {
                amount: number;
                currency: string;
            }, {
                amount: number;
                currency: string;
            }>;
        }, "strip", z.ZodTypeAny, {
            id: string;
            skuId: string;
            quantity: number;
            unitPrice: {
                amount: number;
                currency: string;
            };
        }, {
            id: string;
            skuId: string;
            quantity: number;
            unitPrice: {
                amount: number;
                currency: string;
            };
        }>, "many">;
        total: z.ZodObject<{
            amount: z.ZodNumber;
            currency: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            amount: number;
            currency: string;
        }, {
            amount: number;
            currency: string;
        }>;
        /** 转成的销售订单 id；null = 未转过单，转单幂等靠它判定 */
        convertedOrderId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        /** 转成的销售订单号：服务端派生填充（按 convertedOrderId 查单号），未转单时不填 */
        convertedOrderNo: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        createdAt: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        status: "draft" | "confirmed" | "sent" | "expired";
        total: {
            amount: number;
            currency: string;
        };
        id: string;
        tenantId: string;
        createdAt: string;
        lines: {
            id: string;
            skuId: string;
            quantity: number;
            unitPrice: {
                amount: number;
                currency: string;
            };
        }[];
        quotationNo: string;
        customerId?: string | null | undefined;
        validUntil?: string | null | undefined;
        convertedOrderId?: string | null | undefined;
        convertedOrderNo?: string | null | undefined;
    }, {
        status: "draft" | "confirmed" | "sent" | "expired";
        total: {
            amount: number;
            currency: string;
        };
        id: string;
        tenantId: string;
        createdAt: string;
        lines: {
            id: string;
            skuId: string;
            quantity: number;
            unitPrice: {
                amount: number;
                currency: string;
            };
        }[];
        quotationNo: string;
        customerId?: string | null | undefined;
        validUntil?: string | null | undefined;
        convertedOrderId?: string | null | undefined;
        convertedOrderNo?: string | null | undefined;
    }>, "many">;
    total: z.ZodNumber;
    page: z.ZodNumber;
    pageSize: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    page: number;
    pageSize: number;
    items: {
        status: "draft" | "confirmed" | "sent" | "expired";
        total: {
            amount: number;
            currency: string;
        };
        id: string;
        tenantId: string;
        createdAt: string;
        lines: {
            id: string;
            skuId: string;
            quantity: number;
            unitPrice: {
                amount: number;
                currency: string;
            };
        }[];
        quotationNo: string;
        customerId?: string | null | undefined;
        validUntil?: string | null | undefined;
        convertedOrderId?: string | null | undefined;
        convertedOrderNo?: string | null | undefined;
    }[];
    total: number;
}, {
    page: number;
    pageSize: number;
    items: {
        status: "draft" | "confirmed" | "sent" | "expired";
        total: {
            amount: number;
            currency: string;
        };
        id: string;
        tenantId: string;
        createdAt: string;
        lines: {
            id: string;
            skuId: string;
            quantity: number;
            unitPrice: {
                amount: number;
                currency: string;
            };
        }[];
        quotationNo: string;
        customerId?: string | null | undefined;
        validUntil?: string | null | undefined;
        convertedOrderId?: string | null | undefined;
        convertedOrderNo?: string | null | undefined;
    }[];
    total: number;
}>;
export type QuotationPage = z.infer<typeof QuotationPageSchema>;
