"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ShipmentPageSchema = exports.UpdateShipmentRequestSchema = exports.ShipShipmentRequestSchema = exports.CreateShipmentRequestSchema = exports.ShipmentSchema = exports.ShipmentLineSchema = exports.SHIPMENT_TRANSITIONS = exports.ShipmentStatusSchema = void 0;
const zod_1 = require("zod");
const common_1 = require("./common");
/** 发货单：draft -> picking -> packed -> shipped -> delivered；draft/picking/packed -> cancelled */
exports.ShipmentStatusSchema = zod_1.z.enum(['draft', 'picking', 'packed', 'shipped', 'delivered', 'cancelled']);
/** 显式状态机：终态不可回退，照抄退货单的做法 */
exports.SHIPMENT_TRANSITIONS = {
    draft: ['picking', 'cancelled'],
    picking: ['packed', 'cancelled'],
    packed: ['shipped', 'cancelled'],
    shipped: ['delivered'],
    delivered: [],
    cancelled: [],
};
exports.ShipmentLineSchema = zod_1.z.object({
    skuId: common_1.IdSchema,
    quantity: zod_1.z.number().int().positive(),
    /** 拣货时回填：履约扣数的同一批次（findLotBySku 的批次） */
    batchCode: zod_1.z.string().nullable(),
});
/** 发货单：一单只针对一个销售订单，行照抄订单行 */
exports.ShipmentSchema = zod_1.z.object({
    id: common_1.IdSchema,
    tenantId: common_1.IdSchema,
    shipmentNo: zod_1.z.string(),
    orderId: common_1.IdSchema,
    orderNo: zod_1.z.string(),
    status: exports.ShipmentStatusSchema,
    lines: zod_1.z.array(exports.ShipmentLineSchema),
    /** 承运商与物流单号：发货时必填 */
    carrier: zod_1.z.string().nullable(),
    trackingNo: zod_1.z.string().nullable(),
    createdAt: zod_1.z.string(),
    shippedAt: zod_1.z.string().nullable(),
    deliveredAt: zod_1.z.string().nullable(),
    /**
     * 本次发货联动履约自动生成的会计凭证号：仅发货（PATCH status=shipped 且订单
     * 由 paid 联动履约）的响应填充；订单已履约时凭证早已生成、不填。不落库。
     */
    generatedVoucherNo: zod_1.z.string().optional(),
});
exports.CreateShipmentRequestSchema = zod_1.z.object({
    orderId: common_1.IdSchema,
});
/** 发货字段约束的唯一真源：UpdateShipmentRequestSchema 的 carrier / trackingNo 直接复用本 schema 的 shape，改这里即改 PATCH 校验 */
exports.ShipShipmentRequestSchema = zod_1.z.object({
    carrier: zod_1.z.string().min(1, '承运商不能为空').max(64),
    trackingNo: zod_1.z.string().min(1, '物流单号不能为空').max(64),
});
/**
 * PATCH /shipments/:id 的 body：拣货 / 打包 / 发货 / 送达 / 取消共用一个 body（RESTful）。
 * - status 只接受 picking / packed / shipped / delivered / cancelled——draft 是初始状态，
 *   不可由 PATCH 回到草稿。
 * - status='shipped' 时 carrier 与 trackingNo 均必填（约束复用 ShipShipmentRequestSchema，
 *   各 1–64 字）；
 * - 空 body 由本 schema 拒绝；非法流转仍由后端状态机校验（409）。
 */
exports.UpdateShipmentRequestSchema = zod_1.z
    .object({
    status: zod_1.z.enum(['picking', 'packed', 'shipped', 'delivered', 'cancelled']).optional(),
    carrier: exports.ShipShipmentRequestSchema.shape.carrier.optional(),
    trackingNo: exports.ShipShipmentRequestSchema.shape.trackingNo.optional(),
})
    .superRefine((v, ctx) => {
    if (v.status === undefined) {
        ctx.addIssue({
            code: zod_1.z.ZodIssueCode.custom,
            message: '至少要带 status',
            path: ['status'],
        });
    }
    if (v.status === 'shipped') {
        if (v.carrier === undefined) {
            ctx.addIssue({
                code: zod_1.z.ZodIssueCode.custom,
                message: '承运商不能为空',
                path: ['carrier'],
            });
        }
        if (v.trackingNo === undefined) {
            ctx.addIssue({
                code: zod_1.z.ZodIssueCode.custom,
                message: '物流单号不能为空',
                path: ['trackingNo'],
            });
        }
    }
});
exports.ShipmentPageSchema = (0, common_1.pageResult)(exports.ShipmentSchema);
