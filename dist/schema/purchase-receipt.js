"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateGoodsReceiptRequestSchema = exports.GoodsReceiptListQuerySchema = exports.GoodsReceiptPageSchema = exports.GoodsReceiptSchema = exports.GoodsReceiptLineSchema = exports.GoodsReceiptStatusSchema = void 0;
const zod_1 = require("zod");
const common_1 = require("./common");
/** 入库单状态：posted = 已入库（建单初始态）；voided = 已作废（终态，作废回滚库存见后续逻辑波次） */
exports.GoodsReceiptStatusSchema = zod_1.z.enum(['posted', 'voided']);
/** 采购入库单（GRN）：每次入库动作建一张，记录本次实际收到的行与批次 */
exports.GoodsReceiptLineSchema = zod_1.z.object({
    id: common_1.IdSchema,
    skuId: common_1.IdSchema,
    quantity: zod_1.z.number().int().positive(),
    /** 本次入库进的批次（无批次时新建，batchCode = 采购单号；有批次时为既有批次） */
    batchCode: zod_1.z.string(),
});
exports.GoodsReceiptSchema = zod_1.z.object({
    id: common_1.IdSchema,
    tenantId: common_1.IdSchema,
    receiptNo: zod_1.z.string(),
    purchaseOrderId: common_1.IdSchema,
    orderNo: zod_1.z.string(),
    /** 存量入库单无此字段，解析时默认 posted（与 DB 列默认值同口径） */
    status: exports.GoodsReceiptStatusSchema.default('posted'),
    lines: zod_1.z.array(exports.GoodsReceiptLineSchema),
    receivedAt: zod_1.z.string(),
    createdAt: zod_1.z.string(),
});
exports.GoodsReceiptPageSchema = (0, common_1.pageResult)(exports.GoodsReceiptSchema);
exports.GoodsReceiptListQuerySchema = zod_1.z.object({
    purchaseOrderId: zod_1.z.string().uuid().optional(),
});
/**
 * PATCH /purchase/receipts/:id 的 body：目前只支持作废 { status: 'voided' }（RESTful，
 * 与其他单据 Update*Request 同款）。posted 是建单初始状态，不可由 PATCH 回到已入库；
 * 是否可作废（库存是否已被占用/出库等）由后端校验，见后续逻辑波次。
 */
exports.UpdateGoodsReceiptRequestSchema = zod_1.z.object({
    status: zod_1.z.enum(['voided']),
});
