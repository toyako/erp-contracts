"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TransferPageSchema = exports.CreateTransferRequestSchema = exports.UpdateTransferRequestSchema = exports.RejectTransferRequestSchema = exports.TransferSchema = exports.TRANSFER_TRANSITIONS = exports.TransferStatusSchema = void 0;
const zod_1 = require("zod");
const common_1 = require("./common");
/** 调拨：draft -> submitted -> approved -> completed；提交后可拒绝/取消；rejected 为终态 */
exports.TransferStatusSchema = zod_1.z.enum([
    'draft',
    'submitted',
    'approved',
    'rejected',
    'completed',
    'cancelled',
]);
/** 显式状态机：终态不可回退，照抄退货单的做法 */
exports.TRANSFER_TRANSITIONS = {
    draft: ['submitted', 'cancelled'],
    submitted: ['approved', 'rejected', 'cancelled'],
    approved: ['completed', 'cancelled'],
    rejected: [],
    completed: [],
    cancelled: [],
};
/** 调拨单：在两个仓库/库位之间移动一个 SKU 的库存，数量从源批次扣、往目标批次加 */
exports.TransferSchema = zod_1.z.object({
    id: common_1.IdSchema,
    tenantId: common_1.IdSchema,
    transferNo: zod_1.z.string(),
    skuId: common_1.IdSchema,
    fromLocation: zod_1.z.string().min(1).max(32),
    toLocation: zod_1.z.string().min(1).max(32),
    quantity: zod_1.z.number().int().positive(),
    status: exports.TransferStatusSchema,
    /** 完成时实际动用的源批次号（FIFO 取批），draft 为 null；流水凭此定位批次 */
    batchCode: zod_1.z.string().nullable(),
    /** 拒绝原因：仅 rejected 状态下有值，由审核人在拒绝时填写 */
    rejectReason: zod_1.z.string().nullable(),
    createdAt: zod_1.z.string(),
    completedAt: zod_1.z.string().nullable(),
});
/** 拒绝原因约束的唯一真源（1–200 字，落库到 rejectReason）：UpdateTransferRequestSchema 的 reason 字段直接复用本 schema 的 shape，改这里即改 PATCH 校验 */
exports.RejectTransferRequestSchema = zod_1.z.object({
    reason: zod_1.z.string().min(1, '拒绝原因不能为空').max(200, '拒绝原因最多 200 字'),
});
/**
 * PATCH /transfers/:id 的 body：提交 / 审核 / 驳回 / 完成 / 取消共用一个 body（RESTful）。
 * - status 只接受 submitted / approved / rejected / completed / cancelled——draft 是
 *   初始状态，不可由 PATCH 回到草稿。
 * - status='rejected' 时 reason 必填（约束复用 RejectTransferRequestSchema，1–200 字）；
 * - 空 body 由本 schema 拒绝；非法流转仍由后端状态机校验（409）。
 */
exports.UpdateTransferRequestSchema = zod_1.z
    .object({
    status: zod_1.z.enum(['submitted', 'approved', 'rejected', 'completed', 'cancelled']).optional(),
    reason: exports.RejectTransferRequestSchema.shape.reason.optional(),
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
exports.CreateTransferRequestSchema = zod_1.z.object({
    skuId: common_1.IdSchema,
    fromLocation: zod_1.z.string().min(1, '源库位不能为空').max(32),
    toLocation: zod_1.z.string().min(1, '目标库位不能为空').max(32),
    quantity: zod_1.z.number().int().positive(),
});
exports.TransferPageSchema = (0, common_1.pageResult)(exports.TransferSchema);
