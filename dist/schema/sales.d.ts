import { z } from 'zod';
export declare const OrderStatusSchema: z.ZodEnum<["draft", "confirmed", "paid", "fulfilled", "cancelled"]>;
export type OrderStatus = z.infer<typeof OrderStatusSchema>;
/** 显式状态机：终态不可回退，见 docs/domain/state-machines.md */
export declare const ORDER_TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]>;
export declare const OrderLineSchema: z.ZodObject<{
    id: z.ZodString;
    skuId: z.ZodString;
    quantity: z.ZodNumber;
    /** 成交价由服务端定价服务写入 */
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
export type OrderLine = z.infer<typeof OrderLineSchema>;
export declare const SalesOrderSchema: z.ZodObject<{
    id: z.ZodString;
    tenantId: z.ZodString;
    orderNo: z.ZodString;
    /** 关联客户：可选可空，老数据仍能校验；建单时传了就存，不传为 null */
    customerId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    status: z.ZodEnum<["draft", "confirmed", "paid", "fulfilled", "cancelled"]>;
    lines: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        skuId: z.ZodString;
        quantity: z.ZodNumber;
        /** 成交价由服务端定价服务写入 */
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
    /** 已收款金额：服务端派生填充（按收款核销汇总），后续逻辑波次填充，未填充时不带 */
    paidAmount: z.ZodOptional<z.ZodObject<{
        amount: z.ZodNumber;
        currency: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        amount: number;
        currency: string;
    }, {
        amount: number;
        currency: string;
    }>>;
    /** 待收款金额 = total − paidAmount：服务端派生填充，未填充时不带 */
    remainingAmount: z.ZodOptional<z.ZodObject<{
        amount: z.ZodNumber;
        currency: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        amount: number;
        currency: string;
    }, {
        amount: number;
        currency: string;
    }>>;
    createdAt: z.ZodString;
}, "strip", z.ZodTypeAny, {
    status: "draft" | "confirmed" | "paid" | "fulfilled" | "cancelled";
    total: {
        amount: number;
        currency: string;
    };
    id: string;
    tenantId: string;
    createdAt: string;
    orderNo: string;
    lines: {
        id: string;
        skuId: string;
        quantity: number;
        unitPrice: {
            amount: number;
            currency: string;
        };
    }[];
    customerId?: string | null | undefined;
    paidAmount?: {
        amount: number;
        currency: string;
    } | undefined;
    remainingAmount?: {
        amount: number;
        currency: string;
    } | undefined;
}, {
    status: "draft" | "confirmed" | "paid" | "fulfilled" | "cancelled";
    total: {
        amount: number;
        currency: string;
    };
    id: string;
    tenantId: string;
    createdAt: string;
    orderNo: string;
    lines: {
        id: string;
        skuId: string;
        quantity: number;
        unitPrice: {
            amount: number;
            currency: string;
        };
    }[];
    customerId?: string | null | undefined;
    paidAmount?: {
        amount: number;
        currency: string;
    } | undefined;
    remainingAmount?: {
        amount: number;
        currency: string;
    } | undefined;
}>;
export type SalesOrder = z.infer<typeof SalesOrderSchema>;
/** 客户端只传 SKU 与数量，绝不接收金额；customerId 可选，传了则校验客户存在 */
export declare const CreateOrderRequestSchema: z.ZodEffects<z.ZodObject<{
    customerId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    /** 由报价单转单：行与客户取自报价单本身（见 quotation.ts 转单说明） */
    quotationId: z.ZodOptional<z.ZodString>;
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
}, "strip", z.ZodTypeAny, {
    customerId?: string | null | undefined;
    lines?: {
        skuId: string;
        quantity: number;
    }[] | undefined;
    quotationId?: string | undefined;
}, {
    customerId?: string | null | undefined;
    lines?: {
        skuId: string;
        quantity: number;
    }[] | undefined;
    quotationId?: string | undefined;
}>, {
    customerId?: string | null | undefined;
    lines?: {
        skuId: string;
        quantity: number;
    }[] | undefined;
    quotationId?: string | undefined;
}, {
    customerId?: string | null | undefined;
    lines?: {
        skuId: string;
        quantity: number;
    }[] | undefined;
    quotationId?: string | undefined;
}>;
export type CreateOrderRequest = z.infer<typeof CreateOrderRequestSchema>;
/**
 * PATCH /sales/orders/:id 的 body：确认 / 履约 / 取消三个操作共用一个 body（RESTful，
 * 不再为 confirm / fulfill / cancel 各建动作端点与请求 schema）。
 * - status 只接受 confirmed / fulfilled / cancelled——paid 只能由收款单确认/核销的
 *   副作用产生，不可由订单 PATCH 直达；draft 是建单时的初始状态，不可由 PATCH 回到草稿。
 * - 空 body 由本 schema 拒绝；非法流转仍由后端状态机校验（409）。
 * - 草稿编辑字段 customerId / lines 与 status 共用一个 body（全部可选，不传行为不变）；
 *   编辑逻辑（仅草稿、重算价、库存占用调整）见后续逻辑波次，本波次只加 schema。
 */
export declare const UpdateOrderRequestSchema: z.ZodEffects<z.ZodObject<{
    status: z.ZodOptional<z.ZodEnum<["confirmed", "fulfilled", "cancelled"]>>;
    /** 草稿编辑：改客户（传 null = 清除客户）；仅草稿可改由后端校验，见后续逻辑波次 */
    customerId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    /** 草稿编辑：改行（与建单同形，行价由服务端重算）；仅草稿可改由后端校验 */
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
}, "strip", z.ZodTypeAny, {
    status?: "confirmed" | "fulfilled" | "cancelled" | undefined;
    customerId?: string | null | undefined;
    lines?: {
        skuId: string;
        quantity: number;
    }[] | undefined;
}, {
    status?: "confirmed" | "fulfilled" | "cancelled" | undefined;
    customerId?: string | null | undefined;
    lines?: {
        skuId: string;
        quantity: number;
    }[] | undefined;
}>, {
    status?: "confirmed" | "fulfilled" | "cancelled" | undefined;
    customerId?: string | null | undefined;
    lines?: {
        skuId: string;
        quantity: number;
    }[] | undefined;
}, {
    status?: "confirmed" | "fulfilled" | "cancelled" | undefined;
    customerId?: string | null | undefined;
    lines?: {
        skuId: string;
        quantity: number;
    }[] | undefined;
}>;
export type UpdateOrderRequest = z.infer<typeof UpdateOrderRequestSchema>;
export declare const SalesOrderPageSchema: z.ZodObject<{
    items: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        tenantId: z.ZodString;
        orderNo: z.ZodString;
        /** 关联客户：可选可空，老数据仍能校验；建单时传了就存，不传为 null */
        customerId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        status: z.ZodEnum<["draft", "confirmed", "paid", "fulfilled", "cancelled"]>;
        lines: z.ZodArray<z.ZodObject<{
            id: z.ZodString;
            skuId: z.ZodString;
            quantity: z.ZodNumber;
            /** 成交价由服务端定价服务写入 */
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
        /** 已收款金额：服务端派生填充（按收款核销汇总），后续逻辑波次填充，未填充时不带 */
        paidAmount: z.ZodOptional<z.ZodObject<{
            amount: z.ZodNumber;
            currency: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            amount: number;
            currency: string;
        }, {
            amount: number;
            currency: string;
        }>>;
        /** 待收款金额 = total − paidAmount：服务端派生填充，未填充时不带 */
        remainingAmount: z.ZodOptional<z.ZodObject<{
            amount: z.ZodNumber;
            currency: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            amount: number;
            currency: string;
        }, {
            amount: number;
            currency: string;
        }>>;
        createdAt: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        status: "draft" | "confirmed" | "paid" | "fulfilled" | "cancelled";
        total: {
            amount: number;
            currency: string;
        };
        id: string;
        tenantId: string;
        createdAt: string;
        orderNo: string;
        lines: {
            id: string;
            skuId: string;
            quantity: number;
            unitPrice: {
                amount: number;
                currency: string;
            };
        }[];
        customerId?: string | null | undefined;
        paidAmount?: {
            amount: number;
            currency: string;
        } | undefined;
        remainingAmount?: {
            amount: number;
            currency: string;
        } | undefined;
    }, {
        status: "draft" | "confirmed" | "paid" | "fulfilled" | "cancelled";
        total: {
            amount: number;
            currency: string;
        };
        id: string;
        tenantId: string;
        createdAt: string;
        orderNo: string;
        lines: {
            id: string;
            skuId: string;
            quantity: number;
            unitPrice: {
                amount: number;
                currency: string;
            };
        }[];
        customerId?: string | null | undefined;
        paidAmount?: {
            amount: number;
            currency: string;
        } | undefined;
        remainingAmount?: {
            amount: number;
            currency: string;
        } | undefined;
    }>, "many">;
    total: z.ZodNumber;
    page: z.ZodNumber;
    pageSize: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    page: number;
    pageSize: number;
    items: {
        status: "draft" | "confirmed" | "paid" | "fulfilled" | "cancelled";
        total: {
            amount: number;
            currency: string;
        };
        id: string;
        tenantId: string;
        createdAt: string;
        orderNo: string;
        lines: {
            id: string;
            skuId: string;
            quantity: number;
            unitPrice: {
                amount: number;
                currency: string;
            };
        }[];
        customerId?: string | null | undefined;
        paidAmount?: {
            amount: number;
            currency: string;
        } | undefined;
        remainingAmount?: {
            amount: number;
            currency: string;
        } | undefined;
    }[];
    total: number;
}, {
    page: number;
    pageSize: number;
    items: {
        status: "draft" | "confirmed" | "paid" | "fulfilled" | "cancelled";
        total: {
            amount: number;
            currency: string;
        };
        id: string;
        tenantId: string;
        createdAt: string;
        orderNo: string;
        lines: {
            id: string;
            skuId: string;
            quantity: number;
            unitPrice: {
                amount: number;
                currency: string;
            };
        }[];
        customerId?: string | null | undefined;
        paidAmount?: {
            amount: number;
            currency: string;
        } | undefined;
        remainingAmount?: {
            amount: number;
            currency: string;
        } | undefined;
    }[];
    total: number;
}>;
export type SalesOrderPage = z.infer<typeof SalesOrderPageSchema>;
