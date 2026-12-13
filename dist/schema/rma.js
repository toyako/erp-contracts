"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RmaPageSchema = exports.CreateRmaRequestSchema = exports.UpdateRmaRequestSchema = exports.RejectRmaRequestSchema = exports.RmaSchema = exports.RMA_TRANSITIONS = exports.RmaStatusSchema = void 0;
const zod_1 = require("zod");
const common_1 = require("./common");
/** 售后退货：requested -> approved -> received -> refunded；requested -> rejected；requested/approved -> cancelled */
exports.RmaStatusSchema = zod_1.z.enum(['requested', 'approved', 'rejected', 'received', 'refunded', 'cancelled']);
/** 显式状态机：终态不可回退，照抄采购订单的做法 */
exports.RMA_TRANSITIONS = {
    requested: ['approved', 'rejected', 'cancelled'],
    approved: ['received', 'cancelled'],
    rejected: [],
    received: ['refunded'],
    refunded: [],
    cancelled: [],
};
/** 退货单：一单只针对一个订单里一个 SKU 的数量，多 SKU 分多单申请 */
exports.RmaSchema = zod_1.z.object({
    id: common_1.IdSchema,
    tenantId: common_1.IdSchema,
    rmaNo: zod_1.z.string(),
    orderId: common_1.IdSchema,
    skuId: common_1.IdSchema,
    quantity: zod_1.z.number().int().positive(),
    reason: zod_1.z.string().min(1).max(200),
    status: exports.RmaStatusSchema,
    /** 退款金额由服务端按行单价 × 数量算，客户端不传金额 */
    refundAmount: common_1.MoneySchema,
    /** 拒绝原因：仅 rejected 状态下有值，由审核人在拒绝时填写 */
    rejectReason: zod_1.z.string().nullable(),
    createdAt: zod_1.z.string(),
    receivedAt: zod_1.z.string().nullable(),
});
/** 拒绝原因约束的唯一真源（1–200 字，落库到 rejectReason）：UpdateRmaRequestSchema 的 reason 字段直接复用本 schema 的 shape，改这里即改 PATCH 校验 */
exports.RejectRmaRequestSchema = zod_1.z.object({
    reason: zod_1.z.string().min(1, '拒绝原因不能为空').max(200, '拒绝原因最多 200 字'),
});
/**
 * PATCH /rmas/:id 的 body：审核 / 驳回 / 收货 / 退款 / 取消共用一个 body（RESTful）。
 * - status 只接受 approved / rejected / received / refunded / cancelled——requested 是
 *   初始状态，不可由 PATCH 回到。
 * - status='rejected' 时 reason 必填（约束复用 RejectRmaRequestSchema，1–200 字）；
 * - 空 body 由本 schema 拒绝；非法流转仍由后端状态机校验（409）。
 */
exports.UpdateRmaRequestSchema = zod_1.z
    .object({
    status: zod_1.z.enum(['approved', 'rejected', 'received', 'refunded', 'cancelled']).optional(),
    reason: exports.RejectRmaRequestSchema.shape.reason.optional(),
})
    .superRefine((v, ctx) => {
    if (v.status === undefined) {
        ctx.addIssue({
            code: zod_1.z.ZodIssueCode.custom,
            message: '至少要带 status',
            path: ['status'],
        });
    }
    if (v.status === 'rejected' && v.reason === undefined) {
        ctx.addIssue({
            code: zod_1.z.ZodIssueCode.custom,
            message: '拒绝原因不能为空',
            path: ['reason'],
        });
    }
});
exports.CreateRmaRequestSchema = zod_1.z.object({
    orderId: common_1.IdSchema,
    skuId: common_1.IdSchema,
    quantity: zod_1.z.number().int().positive(),
    reason: zod_1.z.string().min(1, '退货原因不能为空').max(200),
});
exports.RmaPageSchema = (0, common_1.pageResult)(exports.RmaSchema);
