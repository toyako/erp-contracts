import { z } from 'zod';
/** 供应商（采购上下文） */
export declare const SupplierSchema: z.ZodObject<{
    id: z.ZodString;
    tenantId: z.ZodString;
    code: z.ZodString;
    name: z.ZodString;
    contact: z.ZodOptional<z.ZodString>;
    phone: z.ZodOptional<z.ZodString>;
    rating: z.ZodNumber;
    enabled: z.ZodBoolean;
}, "strip", z.ZodTypeAny, {
    code: string;
    id: string;
    tenantId: string;
    name: string;
    enabled: boolean;
    rating: number;
    contact?: string | undefined;
    phone?: string | undefined;
}, {
    code: string;
    id: string;
    tenantId: string;
    name: string;
    enabled: boolean;
    rating: number;
    contact?: string | undefined;
    phone?: string | undefined;
}>;
export type Supplier = z.infer<typeof SupplierSchema>;
export declare const CreateSupplierRequestSchema: z.ZodObject<{
    code: z.ZodString;
    name: z.ZodString;
    contact: z.ZodOptional<z.ZodString>;
    phone: z.ZodOptional<z.ZodString>;
    rating: z.ZodDefault<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    code: string;
    name: string;
    rating: number;
    contact?: string | undefined;
    phone?: string | undefined;
}, {
    code: string;
    name: string;
    contact?: string | undefined;
    phone?: string | undefined;
    rating?: number | undefined;
}>;
export type CreateSupplierRequest = z.infer<typeof CreateSupplierRequestSchema>;
/** 供应商编辑：只传要改的字段，编码不可改 */
export declare const UpdateSupplierRequestSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    contact: z.ZodOptional<z.ZodString>;
    phone: z.ZodOptional<z.ZodString>;
    rating: z.ZodOptional<z.ZodNumber>;
    enabled: z.ZodOptional<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    name?: string | undefined;
    enabled?: boolean | undefined;
    contact?: string | undefined;
    phone?: string | undefined;
    rating?: number | undefined;
}, {
    name?: string | undefined;
    enabled?: boolean | undefined;
    contact?: string | undefined;
    phone?: string | undefined;
    rating?: number | undefined;
}>;
export type UpdateSupplierRequest = z.infer<typeof UpdateSupplierRequestSchema>;
/** 采购订单：draft -> submitted（待审核） -> approved（已审核） -> received / 部分入库 / cancelled；驳回为终态 */
export declare const PurchaseOrderStatusSchema: z.ZodEnum<["draft", "submitted", "approved", "partially_received", "received", "rejected", "cancelled"]>;
export type PurchaseOrderStatus = z.infer<typeof PurchaseOrderStatusSchema>;
/** 显式状态机：终态不可回退，照抄销售订单的做法；rejected 沿用退货单/调拨单的终态口径 */
export declare const PURCHASE_ORDER_TRANSITIONS: Record<PurchaseOrderStatus, readonly PurchaseOrderStatus[]>;
export declare const PurchaseOrderLineSchema: z.ZodObject<{
    id: z.ZodString;
    skuId: z.ZodString;
    quantity: z.ZodNumber;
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
    /** 已收数量（分批入库累加），默认 0 */
    receivedQty: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    id: string;
    skuId: string;
    quantity: number;
    unitPrice: {
        amount: number;
        currency: string;
    };
    receivedQty: number;
}, {
    id: string;
    skuId: string;
    quantity: number;
    unitPrice: {
        amount: number;
        currency: string;
    };
    receivedQty: number;
}>;
export type PurchaseOrderLine = z.infer<typeof PurchaseOrderLineSchema>;
export declare const PurchaseOrderSchema: z.ZodObject<{
    id: z.ZodString;
    tenantId: z.ZodString;
    orderNo: z.ZodString;
    supplierId: z.ZodString;
    status: z.ZodEnum<["draft", "submitted", "approved", "partially_received", "received", "rejected", "cancelled"]>;
    lines: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        skuId: z.ZodString;
        quantity: z.ZodNumber;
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
        /** 已收数量（分批入库累加），默认 0 */
        receivedQty: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        id: string;
        skuId: string;
        quantity: number;
        unitPrice: {
            amount: number;
            currency: string;
        };
        receivedQty: number;
    }, {
        id: string;
        skuId: string;
        quantity: number;
        unitPrice: {
            amount: number;
            currency: string;
        };
        receivedQty: number;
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
    /** 驳回原因（仅 rejected 时有值） */
    rejectReason: z.ZodNullable<z.ZodString>;
    createdAt: z.ZodString;
}, "strip", z.ZodTypeAny, {
    status: "received" | "draft" | "cancelled" | "submitted" | "approved" | "partially_received" | "rejected";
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
        receivedQty: number;
    }[];
    supplierId: string;
    rejectReason: string | null;
}, {
    status: "received" | "draft" | "cancelled" | "submitted" | "approved" | "partially_received" | "rejected";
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
        receivedQty: number;
    }[];
    supplierId: string;
    rejectReason: string | null;
}>;
export type PurchaseOrder = z.infer<typeof PurchaseOrderSchema>;
export declare const CreatePurchaseOrderRequestSchema: z.ZodObject<{
    supplierId: z.ZodString;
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
    supplierId: string;
}, {
    lines: {
        skuId: string;
        quantity: number;
    }[];
    supplierId: string;
}>;
export type CreatePurchaseOrderRequest = z.infer<typeof CreatePurchaseOrderRequestSchema>;
export declare const PurchaseOrderPageSchema: z.ZodObject<{
    items: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        tenantId: z.ZodString;
        orderNo: z.ZodString;
        supplierId: z.ZodString;
        status: z.ZodEnum<["draft", "submitted", "approved", "partially_received", "received", "rejected", "cancelled"]>;
        lines: z.ZodArray<z.ZodObject<{
            id: z.ZodString;
            skuId: z.ZodString;
            quantity: z.ZodNumber;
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
            /** 已收数量（分批入库累加），默认 0 */
            receivedQty: z.ZodNumber;
        }, "strip", z.ZodTypeAny, {
            id: string;
            skuId: string;
            quantity: number;
            unitPrice: {
                amount: number;
                currency: string;
            };
            receivedQty: number;
        }, {
            id: string;
            skuId: string;
            quantity: number;
            unitPrice: {
                amount: number;
                currency: string;
            };
            receivedQty: number;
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
        /** 驳回原因（仅 rejected 时有值） */
        rejectReason: z.ZodNullable<z.ZodString>;
        createdAt: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        status: "received" | "draft" | "cancelled" | "submitted" | "approved" | "partially_received" | "rejected";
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
            receivedQty: number;
        }[];
        supplierId: string;
        rejectReason: string | null;
    }, {
        status: "received" | "draft" | "cancelled" | "submitted" | "approved" | "partially_received" | "rejected";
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
            receivedQty: number;
        }[];
        supplierId: string;
        rejectReason: string | null;
    }>, "many">;
    total: z.ZodNumber;
    page: z.ZodNumber;
    pageSize: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    page: number;
    pageSize: number;
    items: {
        status: "received" | "draft" | "cancelled" | "submitted" | "approved" | "partially_received" | "rejected";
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
            receivedQty: number;
        }[];
        supplierId: string;
        rejectReason: string | null;
    }[];
    total: number;
}, {
    page: number;
    pageSize: number;
    items: {
        status: "received" | "draft" | "cancelled" | "submitted" | "approved" | "partially_received" | "rejected";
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
            receivedQty: number;
        }[];
        supplierId: string;
        rejectReason: string | null;
    }[];
    total: number;
}>;
export type PurchaseOrderPage = z.infer<typeof PurchaseOrderPageSchema>;
/** 驳回原因约束的唯一真源：UpdatePurchaseOrderRequestSchema 的 reason 字段直接复用本 schema 的 shape，改这里即改 PATCH 校验 */
export declare const RejectPurchaseOrderRequestSchema: z.ZodObject<{
    reason: z.ZodString;
}, "strip", z.ZodTypeAny, {
    reason: string;
}, {
    reason: string;
}>;
export type RejectPurchaseOrderRequest = z.infer<typeof RejectPurchaseOrderRequestSchema>;
/**
 * PATCH /purchase/orders/:id 的 body：提交 / 审核 / 驳回 / 取消 / 回草稿共用一个 body（RESTful）。
 * - status 只接受 submitted / approved / rejected / cancelled / draft——partially_received /
 *   received 只能由入库派生，不可由 PATCH 直达；draft 仅供审批驳回后回草稿改单重提，
 *   其他状态回草稿由后端状态机拦截（409）。
 * - status='rejected' 时 reason 必填（约束复用 RejectPurchaseOrderRequestSchema，1–256 字）；
 * - 空 body 由本 schema 拒绝；非法流转仍由后端状态机校验（409）。
 * - 草稿编辑字段 supplierId / lines 与 status 共用一个 body（全部可选，不传行为不变）；
 *   编辑仅草稿可改（驳回单带编辑字段同事务回草稿），后端校验。
 */
export declare const UpdatePurchaseOrderRequestSchema: z.ZodEffects<z.ZodObject<{
    status: z.ZodOptional<z.ZodEnum<["submitted", "approved", "rejected", "cancelled", "draft"]>>;
    /** 草稿编辑：改供应商；仅草稿可改由后端校验，见后续逻辑波次 */
    supplierId: z.ZodOptional<z.ZodString>;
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
    reason: z.ZodOptional<z.ZodString>;
    /** 审批意见：status='approved' 且命中多级审批时记入审批记录（可选） */
    comment: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    status?: "draft" | "cancelled" | "submitted" | "approved" | "rejected" | undefined;
    lines?: {
        skuId: string;
        quantity: number;
    }[] | undefined;
    supplierId?: string | undefined;
    reason?: string | undefined;
    comment?: string | undefined;
}, {
    status?: "draft" | "cancelled" | "submitted" | "approved" | "rejected" | undefined;
    lines?: {
        skuId: string;
        quantity: number;
    }[] | undefined;
    supplierId?: string | undefined;
    reason?: string | undefined;
    comment?: string | undefined;
}>, {
    status?: "draft" | "cancelled" | "submitted" | "approved" | "rejected" | undefined;
    lines?: {
        skuId: string;
        quantity: number;
    }[] | undefined;
    supplierId?: string | undefined;
    reason?: string | undefined;
    comment?: string | undefined;
}, {
    status?: "draft" | "cancelled" | "submitted" | "approved" | "rejected" | undefined;
    lines?: {
        skuId: string;
        quantity: number;
    }[] | undefined;
    supplierId?: string | undefined;
    reason?: string | undefined;
    comment?: string | undefined;
}>;
export type UpdatePurchaseOrderRequest = z.infer<typeof UpdatePurchaseOrderRequestSchema>;
/**
 * 入库请求（POST /purchase/receipts 的 body）：purchaseOrderId 必填，指明入库针对哪张采购单；
 * lines 缺省 = 整单收完（老行为，兼容冒烟与旧调用）；
 * 传 lines = 按行收指定数量（每行须 >0 且 ≤ 剩余量）。
 * 行上 expiryDate 可选：入库批次的到期日 YYYY-MM-DD，不填或传 null = 无期限。
 * 行上 shelfPosition 可选：入库批次的货位（排/列/层），不填或传 null = 未编货位；
 * 合并既有批次时既有货位为空才补上、既有非空不覆盖（与效期同口径）。
 */
export declare const ReceivePurchaseOrderRequestSchema: z.ZodObject<{
    purchaseOrderId: z.ZodString;
    lines: z.ZodOptional<z.ZodArray<z.ZodObject<{
        skuId: z.ZodString;
        quantity: z.ZodNumber;
        expiryDate: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        shelfPosition: z.ZodOptional<z.ZodNullable<z.ZodObject<{
            aisle: z.ZodNumber;
            bay: z.ZodNumber;
            level: z.ZodNumber;
        }, "strip", z.ZodTypeAny, {
            aisle: number;
            bay: number;
            level: number;
        }, {
            aisle: number;
            bay: number;
            level: number;
        }>>>;
    }, "strip", z.ZodTypeAny, {
        skuId: string;
        quantity: number;
        expiryDate?: string | null | undefined;
        shelfPosition?: {
            aisle: number;
            bay: number;
            level: number;
        } | null | undefined;
    }, {
        skuId: string;
        quantity: number;
        expiryDate?: string | null | undefined;
        shelfPosition?: {
            aisle: number;
            bay: number;
            level: number;
        } | null | undefined;
    }>, "many">>;
}, "strip", z.ZodTypeAny, {
    purchaseOrderId: string;
    lines?: {
        skuId: string;
        quantity: number;
        expiryDate?: string | null | undefined;
        shelfPosition?: {
            aisle: number;
            bay: number;
            level: number;
        } | null | undefined;
    }[] | undefined;
}, {
    purchaseOrderId: string;
    lines?: {
        skuId: string;
        quantity: number;
        expiryDate?: string | null | undefined;
        shelfPosition?: {
            aisle: number;
            bay: number;
            level: number;
        } | null | undefined;
    }[] | undefined;
}>;
export type ReceivePurchaseOrderRequest = z.infer<typeof ReceivePurchaseOrderRequestSchema>;
