import { z } from 'zod';
/** 默认仓库：原型稿里的主仓；新批次（采购/RMA 入库）无指定仓库时落这里 */
export declare const DEFAULT_LOCATION = "\u4E3B\u4ED3";
/**
 * 货位：批次在仓库货架上的物理位置（仓库 3D 定位用）。
 * aisle = 排、bay = 列、level = 层，均为正整数（从 1 起）。
 * 批次 shelfPosition 为 null = 未编货位（存量批次与未指定货位的入库批次）；
 * 前端展示时对 null 自行派生占位位置，后端不造假数据。
 */
export declare const ShelfPositionSchema: z.ZodObject<{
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
}>;
export type ShelfPosition = z.infer<typeof ShelfPositionSchema>;
export declare const InventoryLotSchema: z.ZodObject<{
    id: z.ZodString;
    tenantId: z.ZodString;
    skuId: z.ZodString;
    batchCode: z.ZodString;
    /** 仓库/库位：批次归属的物理位置，调拨在不同位置间移动库存 */
    location: z.ZodString;
    /** 可被占用的数量 */
    availableQty: z.ZodNumber;
    /** 已下单未履约、不可再售的数量 */
    reservedQty: z.ZodNumber;
    totalQty: z.ZodNumber;
    /** 到期日 YYYY-MM-DD；null = 无期限（存量批次与未填效期的入库批次行为不变，不参与临期/过期统计） */
    expiryDate: z.ZodNullable<z.ZodString>;
    /** 货位（排/列/层）；null = 未编货位，前端 3D 展示时自行派生占位位置 */
    shelfPosition: z.ZodNullable<z.ZodObject<{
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
    }>>;
}, "strip", z.ZodTypeAny, {
    id: string;
    tenantId: string;
    skuId: string;
    batchCode: string;
    location: string;
    availableQty: number;
    reservedQty: number;
    totalQty: number;
    expiryDate: string | null;
    shelfPosition: {
        aisle: number;
        bay: number;
        level: number;
    } | null;
}, {
    id: string;
    tenantId: string;
    skuId: string;
    batchCode: string;
    location: string;
    availableQty: number;
    reservedQty: number;
    totalQty: number;
    expiryDate: string | null;
    shelfPosition: {
        aisle: number;
        bay: number;
        level: number;
    } | null;
}>;
export type InventoryLot = z.infer<typeof InventoryLotSchema>;
/**
 * 批次更新请求（PATCH /inventory/lots/:id 的 body）：补录/修正到期日与货位。
 * expiryDate 与 shelfPosition 至少带一个：
 * 传日期串 = 设为该到期日，传 null = 清除为无期限；
 * 传货位对象 = 设为该货位，传 null = 清除货位。
 * 未带的字段不改动（兼容只改到期日的旧调用）。
 */
export declare const UpdateLotRequestSchema: z.ZodEffects<z.ZodObject<{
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
    expiryDate?: string | null | undefined;
    shelfPosition?: {
        aisle: number;
        bay: number;
        level: number;
    } | null | undefined;
}, {
    expiryDate?: string | null | undefined;
    shelfPosition?: {
        aisle: number;
        bay: number;
        level: number;
    } | null | undefined;
}>, {
    expiryDate?: string | null | undefined;
    shelfPosition?: {
        aisle: number;
        bay: number;
        level: number;
    } | null | undefined;
}, {
    expiryDate?: string | null | undefined;
    shelfPosition?: {
        aisle: number;
        bay: number;
        level: number;
    } | null | undefined;
}>;
export type UpdateLotRequest = z.infer<typeof UpdateLotRequestSchema>;
/** 占用只改状态不改总量，禁止用删除记录表示售出 */
export declare const ReserveStockRequestSchema: z.ZodObject<{
    skuId: z.ZodString;
    quantity: z.ZodNumber;
    orderId: z.ZodString;
}, "strip", z.ZodTypeAny, {
    skuId: string;
    quantity: number;
    orderId: string;
}, {
    skuId: string;
    quantity: number;
    orderId: string;
}>;
export type ReserveStockRequest = z.infer<typeof ReserveStockRequestSchema>;
export declare const StockMovementSchema: z.ZodObject<{
    id: z.ZodString;
    lotId: z.ZodString;
    type: z.ZodEnum<["inbound", "reserve", "release", "outbound", "write_off"]>;
    quantity: z.ZodNumber;
    referenceId: z.ZodOptional<z.ZodString>;
    createdAt: z.ZodString;
}, "strip", z.ZodTypeAny, {
    type: "inbound" | "reserve" | "release" | "outbound" | "write_off";
    id: string;
    createdAt: string;
    quantity: number;
    lotId: string;
    referenceId?: string | undefined;
}, {
    type: "inbound" | "reserve" | "release" | "outbound" | "write_off";
    id: string;
    createdAt: string;
    quantity: number;
    lotId: string;
    referenceId?: string | undefined;
}>;
export type StockMovement = z.infer<typeof StockMovementSchema>;
export declare const InventoryLotPageSchema: z.ZodObject<{
    items: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        tenantId: z.ZodString;
        skuId: z.ZodString;
        batchCode: z.ZodString;
        /** 仓库/库位：批次归属的物理位置，调拨在不同位置间移动库存 */
        location: z.ZodString;
        /** 可被占用的数量 */
        availableQty: z.ZodNumber;
        /** 已下单未履约、不可再售的数量 */
        reservedQty: z.ZodNumber;
        totalQty: z.ZodNumber;
        /** 到期日 YYYY-MM-DD；null = 无期限（存量批次与未填效期的入库批次行为不变，不参与临期/过期统计） */
        expiryDate: z.ZodNullable<z.ZodString>;
        /** 货位（排/列/层）；null = 未编货位，前端 3D 展示时自行派生占位位置 */
        shelfPosition: z.ZodNullable<z.ZodObject<{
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
        }>>;
    }, "strip", z.ZodTypeAny, {
        id: string;
        tenantId: string;
        skuId: string;
        batchCode: string;
        location: string;
        availableQty: number;
        reservedQty: number;
        totalQty: number;
        expiryDate: string | null;
        shelfPosition: {
            aisle: number;
            bay: number;
            level: number;
        } | null;
    }, {
        id: string;
        tenantId: string;
        skuId: string;
        batchCode: string;
        location: string;
        availableQty: number;
        reservedQty: number;
        totalQty: number;
        expiryDate: string | null;
        shelfPosition: {
            aisle: number;
            bay: number;
            level: number;
        } | null;
    }>, "many">;
    total: z.ZodNumber;
    page: z.ZodNumber;
    pageSize: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    page: number;
    pageSize: number;
    items: {
        id: string;
        tenantId: string;
        skuId: string;
        batchCode: string;
        location: string;
        availableQty: number;
        reservedQty: number;
        totalQty: number;
        expiryDate: string | null;
        shelfPosition: {
            aisle: number;
            bay: number;
            level: number;
        } | null;
    }[];
    total: number;
}, {
    page: number;
    pageSize: number;
    items: {
        id: string;
        tenantId: string;
        skuId: string;
        batchCode: string;
        location: string;
        availableQty: number;
        reservedQty: number;
        totalQty: number;
        expiryDate: string | null;
        shelfPosition: {
            aisle: number;
            bay: number;
            level: number;
        } | null;
    }[];
    total: number;
}>;
export type InventoryLotPage = z.infer<typeof InventoryLotPageSchema>;
/**
 * 占用明细：建单时逐批占用一条记录（同一订单行可跨多批/多仓多条），
 * 取消释放回原批、履约扣减原批、盘点超占按后建先释释放——
 * 批次 reservedQty 只是这些 active 记录 remainingQty 的汇总（存量聚合占用除外）。
 */
export declare const StockReservationStatusSchema: z.ZodEnum<["active", "released", "consumed"]>;
export type StockReservationStatus = z.infer<typeof StockReservationStatusSchema>;
export declare const StockReservationSchema: z.ZodObject<{
    id: z.ZodString;
    tenantId: z.ZodString;
    orderId: z.ZodString;
    orderNo: z.ZodString;
    orderLineId: z.ZodString;
    skuId: z.ZodString;
    lotId: z.ZodString;
    /** 占用时的批次号/仓库快照：批次字段后续变化不回写历史占用 */
    batchCode: z.ZodString;
    location: z.ZodString;
    /** 原始占用量 */
    quantity: z.ZodNumber;
    /** 仍占用量：盘点部分释放后小于 quantity；释放/扣减结清后为 0 */
    remainingQty: z.ZodNumber;
    status: z.ZodEnum<["active", "released", "consumed"]>;
    createdAt: z.ZodString;
    updatedAt: z.ZodString;
    /** 结清时间（released / consumed 时记），active 时为 null */
    closedAt: z.ZodNullable<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    status: "active" | "released" | "consumed";
    id: string;
    tenantId: string;
    createdAt: string;
    updatedAt: string;
    skuId: string;
    quantity: number;
    batchCode: string;
    location: string;
    orderId: string;
    lotId: string;
    orderNo: string;
    orderLineId: string;
    remainingQty: number;
    closedAt: string | null;
}, {
    status: "active" | "released" | "consumed";
    id: string;
    tenantId: string;
    createdAt: string;
    updatedAt: string;
    skuId: string;
    quantity: number;
    batchCode: string;
    location: string;
    orderId: string;
    lotId: string;
    orderNo: string;
    orderLineId: string;
    remainingQty: number;
    closedAt: string | null;
}>;
export type StockReservation = z.infer<typeof StockReservationSchema>;
export declare const StockReservationPageSchema: z.ZodObject<{
    items: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        tenantId: z.ZodString;
        orderId: z.ZodString;
        orderNo: z.ZodString;
        orderLineId: z.ZodString;
        skuId: z.ZodString;
        lotId: z.ZodString;
        /** 占用时的批次号/仓库快照：批次字段后续变化不回写历史占用 */
        batchCode: z.ZodString;
        location: z.ZodString;
        /** 原始占用量 */
        quantity: z.ZodNumber;
        /** 仍占用量：盘点部分释放后小于 quantity；释放/扣减结清后为 0 */
        remainingQty: z.ZodNumber;
        status: z.ZodEnum<["active", "released", "consumed"]>;
        createdAt: z.ZodString;
        updatedAt: z.ZodString;
        /** 结清时间（released / consumed 时记），active 时为 null */
        closedAt: z.ZodNullable<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        status: "active" | "released" | "consumed";
        id: string;
        tenantId: string;
        createdAt: string;
        updatedAt: string;
        skuId: string;
        quantity: number;
        batchCode: string;
        location: string;
        orderId: string;
        lotId: string;
        orderNo: string;
        orderLineId: string;
        remainingQty: number;
        closedAt: string | null;
    }, {
        status: "active" | "released" | "consumed";
        id: string;
        tenantId: string;
        createdAt: string;
        updatedAt: string;
        skuId: string;
        quantity: number;
        batchCode: string;
        location: string;
        orderId: string;
        lotId: string;
        orderNo: string;
        orderLineId: string;
        remainingQty: number;
        closedAt: string | null;
    }>, "many">;
    total: z.ZodNumber;
    page: z.ZodNumber;
    pageSize: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    page: number;
    pageSize: number;
    items: {
        status: "active" | "released" | "consumed";
        id: string;
        tenantId: string;
        createdAt: string;
        updatedAt: string;
        skuId: string;
        quantity: number;
        batchCode: string;
        location: string;
        orderId: string;
        lotId: string;
        orderNo: string;
        orderLineId: string;
        remainingQty: number;
        closedAt: string | null;
    }[];
    total: number;
}, {
    page: number;
    pageSize: number;
    items: {
        status: "active" | "released" | "consumed";
        id: string;
        tenantId: string;
        createdAt: string;
        updatedAt: string;
        skuId: string;
        quantity: number;
        batchCode: string;
        location: string;
        orderId: string;
        lotId: string;
        orderNo: string;
        orderLineId: string;
        remainingQty: number;
        closedAt: string | null;
    }[];
    total: number;
}>;
export type StockReservationPage = z.infer<typeof StockReservationPageSchema>;
