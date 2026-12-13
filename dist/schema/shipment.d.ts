import { z } from 'zod';
/** 发货单：draft -> picking -> packed -> shipped -> delivered；draft/picking/packed -> cancelled */
export declare const ShipmentStatusSchema: z.ZodEnum<["draft", "picking", "packed", "shipped", "delivered", "cancelled"]>;
export type ShipmentStatus = z.infer<typeof ShipmentStatusSchema>;
/** 显式状态机：终态不可回退，照抄退货单的做法 */
export declare const SHIPMENT_TRANSITIONS: Record<ShipmentStatus, readonly ShipmentStatus[]>;
export declare const ShipmentLineSchema: z.ZodObject<{
    skuId: z.ZodString;
    quantity: z.ZodNumber;
    /** 拣货时回填：履约扣数的同一批次（findLotBySku 的批次） */
    batchCode: z.ZodNullable<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    skuId: string;
    quantity: number;
    batchCode: string | null;
}, {
    skuId: string;
    quantity: number;
    batchCode: string | null;
}>;
export type ShipmentLine = z.infer<typeof ShipmentLineSchema>;
/** 发货单：一单只针对一个销售订单，行照抄订单行 */
export declare const ShipmentSchema: z.ZodObject<{
    id: z.ZodString;
    tenantId: z.ZodString;
    shipmentNo: z.ZodString;
    orderId: z.ZodString;
    orderNo: z.ZodString;
    status: z.ZodEnum<["draft", "picking", "packed", "shipped", "delivered", "cancelled"]>;
    lines: z.ZodArray<z.ZodObject<{
        skuId: z.ZodString;
        quantity: z.ZodNumber;
        /** 拣货时回填：履约扣数的同一批次（findLotBySku 的批次） */
        batchCode: z.ZodNullable<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        skuId: string;
        quantity: number;
        batchCode: string | null;
    }, {
        skuId: string;
        quantity: number;
        batchCode: string | null;
    }>, "many">;
    /** 承运商与物流单号：发货时必填 */
    carrier: z.ZodNullable<z.ZodString>;
    trackingNo: z.ZodNullable<z.ZodString>;
    createdAt: z.ZodString;
    shippedAt: z.ZodNullable<z.ZodString>;
    deliveredAt: z.ZodNullable<z.ZodString>;
    /**
     * 本次发货联动履约自动生成的会计凭证号：仅发货（PATCH status=shipped 且订单
     * 由 paid 联动履约）的响应填充；订单已履约时凭证早已生成、不填。不落库。
     */
    generatedVoucherNo: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    status: "draft" | "cancelled" | "picking" | "packed" | "shipped" | "delivered";
    id: string;
    tenantId: string;
    createdAt: string;
    orderId: string;
    orderNo: string;
    lines: {
        skuId: string;
        quantity: number;
        batchCode: string | null;
    }[];
    shipmentNo: string;
    carrier: string | null;
    trackingNo: string | null;
    shippedAt: string | null;
    deliveredAt: string | null;
    generatedVoucherNo?: string | undefined;
}, {
    status: "draft" | "cancelled" | "picking" | "packed" | "shipped" | "delivered";
    id: string;
    tenantId: string;
    createdAt: string;
    orderId: string;
    orderNo: string;
    lines: {
        skuId: string;
        quantity: number;
        batchCode: string | null;
    }[];
    shipmentNo: string;
    carrier: string | null;
    trackingNo: string | null;
    shippedAt: string | null;
    deliveredAt: string | null;
    generatedVoucherNo?: string | undefined;
}>;
export type Shipment = z.infer<typeof ShipmentSchema>;
export declare const CreateShipmentRequestSchema: z.ZodObject<{
    orderId: z.ZodString;
}, "strip", z.ZodTypeAny, {
    orderId: string;
}, {
    orderId: string;
}>;
export type CreateShipmentRequest = z.infer<typeof CreateShipmentRequestSchema>;
/** 发货字段约束的唯一真源：UpdateShipmentRequestSchema 的 carrier / trackingNo 直接复用本 schema 的 shape，改这里即改 PATCH 校验 */
export declare const ShipShipmentRequestSchema: z.ZodObject<{
    carrier: z.ZodString;
    trackingNo: z.ZodString;
}, "strip", z.ZodTypeAny, {
    carrier: string;
    trackingNo: string;
}, {
    carrier: string;
    trackingNo: string;
}>;
export type ShipShipmentRequest = z.infer<typeof ShipShipmentRequestSchema>;
/**
 * PATCH /shipments/:id 的 body：拣货 / 打包 / 发货 / 送达 / 取消共用一个 body（RESTful）。
 * - status 只接受 picking / packed / shipped / delivered / cancelled——draft 是初始状态，
 *   不可由 PATCH 回到草稿。
 * - status='shipped' 时 carrier 与 trackingNo 均必填（约束复用 ShipShipmentRequestSchema，
 *   各 1–64 字）；
 * - 空 body 由本 schema 拒绝；非法流转仍由后端状态机校验（409）。
 */
export declare const UpdateShipmentRequestSchema: z.ZodEffects<z.ZodObject<{
    status: z.ZodOptional<z.ZodEnum<["picking", "packed", "shipped", "delivered", "cancelled"]>>;
    carrier: z.ZodOptional<z.ZodString>;
    trackingNo: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    status?: "cancelled" | "picking" | "packed" | "shipped" | "delivered" | undefined;
    carrier?: string | undefined;
    trackingNo?: string | undefined;
}, {
    status?: "cancelled" | "picking" | "packed" | "shipped" | "delivered" | undefined;
    carrier?: string | undefined;
    trackingNo?: string | undefined;
}>, {
    status?: "cancelled" | "picking" | "packed" | "shipped" | "delivered" | undefined;
    carrier?: string | undefined;
    trackingNo?: string | undefined;
}, {
    status?: "cancelled" | "picking" | "packed" | "shipped" | "delivered" | undefined;
    carrier?: string | undefined;
    trackingNo?: string | undefined;
}>;
export type UpdateShipmentRequest = z.infer<typeof UpdateShipmentRequestSchema>;
export declare const ShipmentPageSchema: z.ZodObject<{
    items: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        tenantId: z.ZodString;
        shipmentNo: z.ZodString;
        orderId: z.ZodString;
        orderNo: z.ZodString;
        status: z.ZodEnum<["draft", "picking", "packed", "shipped", "delivered", "cancelled"]>;
        lines: z.ZodArray<z.ZodObject<{
            skuId: z.ZodString;
            quantity: z.ZodNumber;
            /** 拣货时回填：履约扣数的同一批次（findLotBySku 的批次） */
            batchCode: z.ZodNullable<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            skuId: string;
            quantity: number;
            batchCode: string | null;
        }, {
            skuId: string;
            quantity: number;
            batchCode: string | null;
        }>, "many">;
        /** 承运商与物流单号：发货时必填 */
        carrier: z.ZodNullable<z.ZodString>;
        trackingNo: z.ZodNullable<z.ZodString>;
        createdAt: z.ZodString;
        shippedAt: z.ZodNullable<z.ZodString>;
        deliveredAt: z.ZodNullable<z.ZodString>;
        /**
         * 本次发货联动履约自动生成的会计凭证号：仅发货（PATCH status=shipped 且订单
         * 由 paid 联动履约）的响应填充；订单已履约时凭证早已生成、不填。不落库。
         */
        generatedVoucherNo: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        status: "draft" | "cancelled" | "picking" | "packed" | "shipped" | "delivered";
        id: string;
        tenantId: string;
        createdAt: string;
        orderId: string;
        orderNo: string;
        lines: {
            skuId: string;
            quantity: number;
            batchCode: string | null;
        }[];
        shipmentNo: string;
        carrier: string | null;
        trackingNo: string | null;
        shippedAt: string | null;
        deliveredAt: string | null;
        generatedVoucherNo?: string | undefined;
    }, {
        status: "draft" | "cancelled" | "picking" | "packed" | "shipped" | "delivered";
        id: string;
        tenantId: string;
        createdAt: string;
        orderId: string;
        orderNo: string;
        lines: {
            skuId: string;
            quantity: number;
            batchCode: string | null;
        }[];
        shipmentNo: string;
        carrier: string | null;
        trackingNo: string | null;
        shippedAt: string | null;
        deliveredAt: string | null;
        generatedVoucherNo?: string | undefined;
    }>, "many">;
    total: z.ZodNumber;
    page: z.ZodNumber;
    pageSize: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    page: number;
    pageSize: number;
    items: {
        status: "draft" | "cancelled" | "picking" | "packed" | "shipped" | "delivered";
        id: string;
        tenantId: string;
        createdAt: string;
        orderId: string;
        orderNo: string;
        lines: {
            skuId: string;
            quantity: number;
            batchCode: string | null;
        }[];
        shipmentNo: string;
        carrier: string | null;
        trackingNo: string | null;
        shippedAt: string | null;
        deliveredAt: string | null;
        generatedVoucherNo?: string | undefined;
    }[];
    total: number;
}, {
    page: number;
    pageSize: number;
    items: {
        status: "draft" | "cancelled" | "picking" | "packed" | "shipped" | "delivered";
        id: string;
        tenantId: string;
        createdAt: string;
        orderId: string;
        orderNo: string;
        lines: {
            skuId: string;
            quantity: number;
            batchCode: string | null;
        }[];
        shipmentNo: string;
        carrier: string | null;
        trackingNo: string | null;
        shippedAt: string | null;
        deliveredAt: string | null;
        generatedVoucherNo?: string | undefined;
    }[];
    total: number;
}>;
export type ShipmentPage = z.infer<typeof ShipmentPageSchema>;
