import { z } from 'zod';
/** 入库单状态：posted = 已入库（建单初始态）；voided = 已作废（终态，作废回滚库存见后续逻辑波次） */
export declare const GoodsReceiptStatusSchema: z.ZodEnum<["posted", "voided"]>;
export type GoodsReceiptStatus = z.infer<typeof GoodsReceiptStatusSchema>;
/** 采购入库单（GRN）：每次入库动作建一张，记录本次实际收到的行与批次 */
export declare const GoodsReceiptLineSchema: z.ZodObject<{
    id: z.ZodString;
    skuId: z.ZodString;
    quantity: z.ZodNumber;
    /** 本次入库进的批次（无批次时新建，batchCode = 采购单号；有批次时为既有批次） */
    batchCode: z.ZodString;
}, "strip", z.ZodTypeAny, {
    id: string;
    skuId: string;
    quantity: number;
    batchCode: string;
}, {
    id: string;
    skuId: string;
    quantity: number;
    batchCode: string;
}>;
export type GoodsReceiptLine = z.infer<typeof GoodsReceiptLineSchema>;
export declare const GoodsReceiptSchema: z.ZodObject<{
    id: z.ZodString;
    tenantId: z.ZodString;
    receiptNo: z.ZodString;
    purchaseOrderId: z.ZodString;
    orderNo: z.ZodString;
    /** 存量入库单无此字段，解析时默认 posted（与 DB 列默认值同口径） */
    status: z.ZodDefault<z.ZodEnum<["posted", "voided"]>>;
    lines: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        skuId: z.ZodString;
        quantity: z.ZodNumber;
        /** 本次入库进的批次（无批次时新建，batchCode = 采购单号；有批次时为既有批次） */
        batchCode: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        id: string;
        skuId: string;
        quantity: number;
        batchCode: string;
    }, {
        id: string;
        skuId: string;
        quantity: number;
        batchCode: string;
    }>, "many">;
    receivedAt: z.ZodString;
    createdAt: z.ZodString;
}, "strip", z.ZodTypeAny, {
    status: "posted" | "voided";
    id: string;
    tenantId: string;
    createdAt: string;
    orderNo: string;
    lines: {
        id: string;
        skuId: string;
        quantity: number;
        batchCode: string;
    }[];
    purchaseOrderId: string;
    receiptNo: string;
    receivedAt: string;
}, {
    id: string;
    tenantId: string;
    createdAt: string;
    orderNo: string;
    lines: {
        id: string;
        skuId: string;
        quantity: number;
        batchCode: string;
    }[];
    purchaseOrderId: string;
    receiptNo: string;
    receivedAt: string;
    status?: "posted" | "voided" | undefined;
}>;
export type GoodsReceipt = z.infer<typeof GoodsReceiptSchema>;
export declare const GoodsReceiptPageSchema: z.ZodObject<{
    items: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        tenantId: z.ZodString;
        receiptNo: z.ZodString;
        purchaseOrderId: z.ZodString;
        orderNo: z.ZodString;
        /** 存量入库单无此字段，解析时默认 posted（与 DB 列默认值同口径） */
        status: z.ZodDefault<z.ZodEnum<["posted", "voided"]>>;
        lines: z.ZodArray<z.ZodObject<{
            id: z.ZodString;
            skuId: z.ZodString;
            quantity: z.ZodNumber;
            /** 本次入库进的批次（无批次时新建，batchCode = 采购单号；有批次时为既有批次） */
            batchCode: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            id: string;
            skuId: string;
            quantity: number;
            batchCode: string;
        }, {
            id: string;
            skuId: string;
            quantity: number;
            batchCode: string;
        }>, "many">;
        receivedAt: z.ZodString;
        createdAt: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        status: "posted" | "voided";
        id: string;
        tenantId: string;
        createdAt: string;
        orderNo: string;
        lines: {
            id: string;
            skuId: string;
            quantity: number;
            batchCode: string;
        }[];
        purchaseOrderId: string;
        receiptNo: string;
        receivedAt: string;
    }, {
        id: string;
        tenantId: string;
        createdAt: string;
        orderNo: string;
        lines: {
            id: string;
            skuId: string;
            quantity: number;
            batchCode: string;
        }[];
        purchaseOrderId: string;
        receiptNo: string;
        receivedAt: string;
        status?: "posted" | "voided" | undefined;
    }>, "many">;
    total: z.ZodNumber;
    page: z.ZodNumber;
    pageSize: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    page: number;
    pageSize: number;
    items: {
        status: "posted" | "voided";
        id: string;
        tenantId: string;
        createdAt: string;
        orderNo: string;
        lines: {
            id: string;
            skuId: string;
            quantity: number;
            batchCode: string;
        }[];
        purchaseOrderId: string;
        receiptNo: string;
        receivedAt: string;
    }[];
    total: number;
}, {
    page: number;
    pageSize: number;
    items: {
        id: string;
        tenantId: string;
        createdAt: string;
        orderNo: string;
        lines: {
            id: string;
            skuId: string;
            quantity: number;
            batchCode: string;
        }[];
        purchaseOrderId: string;
        receiptNo: string;
        receivedAt: string;
        status?: "posted" | "voided" | undefined;
    }[];
    total: number;
}>;
export type GoodsReceiptPage = z.infer<typeof GoodsReceiptPageSchema>;
export declare const GoodsReceiptListQuerySchema: z.ZodObject<{
    purchaseOrderId: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    purchaseOrderId?: string | undefined;
}, {
    purchaseOrderId?: string | undefined;
}>;
export type GoodsReceiptListQuery = z.infer<typeof GoodsReceiptListQuerySchema>;
/**
 * PATCH /purchase/receipts/:id 的 body：目前只支持作废 { status: 'voided' }（RESTful，
 * 与其他单据 Update*Request 同款）。posted 是建单初始状态，不可由 PATCH 回到已入库；
 * 是否可作废（库存是否已被占用/出库等）由后端校验，见后续逻辑波次。
 */
export declare const UpdateGoodsReceiptRequestSchema: z.ZodObject<{
    status: z.ZodEnum<["voided"]>;
}, "strip", z.ZodTypeAny, {
    status: "voided";
}, {
    status: "voided";
}>;
export type UpdateGoodsReceiptRequest = z.infer<typeof UpdateGoodsReceiptRequestSchema>;
