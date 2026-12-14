"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StockReservationPageSchema = exports.StockReservationSchema = exports.StockReservationStatusSchema = exports.InventoryLotPageSchema = exports.StockMovementSchema = exports.ReserveStockRequestSchema = exports.UpdateLotRequestSchema = exports.InventoryLotSchema = exports.ShelfPositionSchema = exports.DEFAULT_LOCATION = void 0;
const zod_1 = require("zod");
const common_1 = require("./common");
/** 默认仓库：原型稿里的主仓；新批次（采购/RMA 入库）无指定仓库时落这里 */
exports.DEFAULT_LOCATION = '主仓';
/**
 * 货位：批次在仓库货架上的物理位置（仓库 3D 定位用）。
 * aisle = 排、bay = 列、level = 层，均为正整数（从 1 起）。
 * 批次 shelfPosition 为 null = 未编货位（存量批次与未指定货位的入库批次）；
 * 前端展示时对 null 自行派生占位位置，后端不造假数据。
 */
exports.ShelfPositionSchema = zod_1.z.object({
    aisle: zod_1.z.number().int().positive().max(999),
    bay: zod_1.z.number().int().positive().max(999),
    level: zod_1.z.number().int().positive().max(99),
});
exports.InventoryLotSchema = zod_1.z.object({
    id: common_1.IdSchema,
    tenantId: common_1.IdSchema,
    skuId: common_1.IdSchema,
    batchCode: zod_1.z.string().min(1).max(64),
    /** 仓库/库位：批次归属的物理位置，调拨在不同位置间移动库存 */
    location: zod_1.z.string().min(1).max(32),
    /** 可被占用的数量 */
    availableQty: zod_1.z.number().int().nonnegative(),
    /** 已下单未履约、不可再售的数量 */
    reservedQty: zod_1.z.number().int().nonnegative(),
    totalQty: zod_1.z.number().int().nonnegative(),
    /** 到期日 YYYY-MM-DD；null = 无期限（存量批次与未填效期的入库批次行为不变，不参与临期/过期统计） */
    expiryDate: zod_1.z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
    /** 货位（排/列/层）；null = 未编货位，前端 3D 展示时自行派生占位位置 */
    shelfPosition: exports.ShelfPositionSchema.nullable(),
});
/**
 * 批次更新请求（PATCH /inventory/lots/:id 的 body）：补录/修正到期日与货位。
 * expiryDate 与 shelfPosition 至少带一个：
 * 传日期串 = 设为该到期日，传 null = 清除为无期限；
 * 传货位对象 = 设为该货位，传 null = 清除货位。
 * 未带的字段不改动（兼容只改到期日的旧调用）。
 */
exports.UpdateLotRequestSchema = zod_1.z
    .object({
    expiryDate: zod_1.z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/)
        .nullable()
        .optional(),
    shelfPosition: exports.ShelfPositionSchema.nullable().optional(),
})
    .superRefine((v, ctx) => {
    if (v.expiryDate === undefined && v.shelfPosition === undefined) {
        ctx.addIssue({
            code: zod_1.z.ZodIssueCode.custom,
            message: '至少要带 expiryDate 或 shelfPosition 其中之一',
            path: ['expiryDate'],
        });
    }
});
/** 占用只改状态不改总量，禁止用删除记录表示售出 */
exports.ReserveStockRequestSchema = zod_1.z.object({
    skuId: common_1.IdSchema,
    quantity: zod_1.z.number().int().positive(),
    orderId: common_1.IdSchema,
});
exports.StockMovementSchema = zod_1.z.object({
    id: common_1.IdSchema,
    lotId: common_1.IdSchema,
    type: zod_1.z.enum(['inbound', 'reserve', 'release', 'outbound', 'write_off']),
    quantity: zod_1.z.number().int().positive(),
    referenceId: common_1.IdSchema.optional(),
    createdAt: zod_1.z.string().datetime(),
});
exports.InventoryLotPageSchema = (0, common_1.pageResult)(exports.InventoryLotSchema);
/**
 * 占用明细：建单时逐批占用一条记录（同一订单行可跨多批/多仓多条），
 * 取消释放回原批、履约扣减原批、盘点超占按后建先释释放——
 * 批次 reservedQty 只是这些 active 记录 remainingQty 的汇总（存量聚合占用除外）。
 */
exports.StockReservationStatusSchema = zod_1.z.enum(['active', 'released', 'consumed']);
exports.StockReservationSchema = zod_1.z.object({
    id: common_1.IdSchema,
    tenantId: common_1.IdSchema,
    orderId: common_1.IdSchema,
    orderNo: zod_1.z.string().min(1).max(64),
    orderLineId: common_1.IdSchema,
    skuId: common_1.IdSchema,
    lotId: common_1.IdSchema,
    /** 占用时的批次号/仓库快照：批次字段后续变化不回写历史占用 */
    batchCode: zod_1.z.string().min(1).max(64),
    location: zod_1.z.string().min(1).max(32),
    /** 原始占用量 */
    quantity: zod_1.z.number().int().positive(),
    /** 仍占用量：盘点部分释放后小于 quantity；释放/扣减结清后为 0 */
    remainingQty: zod_1.z.number().int().nonnegative(),
    status: exports.StockReservationStatusSchema,
    createdAt: zod_1.z.string().datetime(),
    updatedAt: zod_1.z.string().datetime(),
    /** 结清时间（released / consumed 时记），active 时为 null */
    closedAt: zod_1.z.string().datetime().nullable(),
});
exports.StockReservationPageSchema = (0, common_1.pageResult)(exports.StockReservationSchema);
