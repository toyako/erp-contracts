"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ApprovalListQuerySchema = exports.UpdateApprovalRequestSchema = exports.ApprovalRecordPageSchema = exports.ApprovalRecordSchema = exports.ApprovalInstancePageSchema = exports.ApprovalInstanceSchema = exports.ApprovalInstanceStatusSchema = exports.CreateApprovalRuleRequestSchema = exports.UpdateApprovalRuleRequestSchema = exports.ApprovalRuleSchema = exports.ApprovalLevelSchema = exports.ApprovalRuleDocTypeSchema = void 0;
const zod_1 = require("zod");
const common_1 = require("./common");
const iam_1 = require("./iam");
const permission_1 = require("./permission");
/**
 * 审批流（2026-12-12 扩展）：多单据类型 + 多级顺序审批。
 * 纳入：采购单（提交后审）、销售订单（确认前审）、付款单（确认前审）——三者都是
 * “内部承诺/资金流出”节点。收款单不纳入（资金流入，确认是入账动作而非承诺）；
 * 报价单不纳入（确认是客户接受报价的外部状态，不是内部审批）。
 */
exports.ApprovalRuleDocTypeSchema = zod_1.z.enum(['purchase_order', 'sales_order', 'payment_voucher']);
/**
 * 一级审批人：以角色和/或权限点表达，至少给一项；两项都给时须同时满足。
 * 例：一级 { approverRole: 'sales' }（主管岗暂以 sales 角色代）、
 * 二级 { approverRole: 'admin' }；或 { permission: 'finance.payments:edit' }。
 */
exports.ApprovalLevelSchema = zod_1.z
    .object({
    approverRole: iam_1.RoleSchema.optional(),
    permission: permission_1.PermissionKeySchema.optional(),
})
    .refine((v) => v.approverRole !== undefined || v.permission !== undefined, {
    message: '每一级至少指定审批角色或权限点',
});
/**
 * 审批规则：每种单据一条；单据金额 ≥ 门槛时命中，按 levels 顺序逐级审批，
 * 任一级驳回即终止，全部通过单据才进入下一状态；未命中走原流程。
 * approverRole 为兼容旧字段：取最后一级的角色（无角色时为 admin），新逻辑以 levels 为准。
 */
exports.ApprovalRuleSchema = zod_1.z.object({
    id: common_1.IdSchema,
    tenantId: common_1.IdSchema,
    docType: exports.ApprovalRuleDocTypeSchema,
    thresholdAmount: common_1.MoneySchema,
    approverRole: iam_1.RoleSchema,
    levels: zod_1.z.array(exports.ApprovalLevelSchema).min(1).max(5),
    enabled: zod_1.z.boolean(),
    createdAt: zod_1.z.string(),
    updatedAt: zod_1.z.string(),
});
exports.UpdateApprovalRuleRequestSchema = zod_1.z
    .object({
    thresholdAmount: common_1.MoneySchema.optional(),
    enabled: zod_1.z.boolean().optional(),
    levels: zod_1.z.array(exports.ApprovalLevelSchema).min(1).max(5).optional(),
})
    .refine((v) => v.thresholdAmount !== undefined || v.enabled !== undefined || v.levels !== undefined, { message: '至少改一项' });
/** 新建审批规则：每种单据只有一条，同 docType 已有规则时服务端报 409；levels 缺省为一级管理员 */
exports.CreateApprovalRuleRequestSchema = zod_1.z.object({
    docType: exports.ApprovalRuleDocTypeSchema,
    thresholdAmount: common_1.MoneySchema,
    enabled: zod_1.z.boolean(),
    levels: zod_1.z.array(exports.ApprovalLevelSchema).min(1).max(5).optional(),
});
/** 审批实例状态：pending 审批中 / approved 全过 / rejected 任一级驳回终止 / cancelled 单据取消或作废时终止 */
exports.ApprovalInstanceStatusSchema = zod_1.z.enum(['pending', 'approved', 'rejected', 'cancelled']);
/**
 * 审批实例：单据命中规则进入审批时生成，levels 为生成时的规则快照
 * （之后改规则不影响已在途的审批）。currentLevel 为当前待审级（1 起），
 * 全部通过后 currentLevel = totalLevels。
 */
exports.ApprovalInstanceSchema = zod_1.z.object({
    id: common_1.IdSchema,
    tenantId: common_1.IdSchema,
    ruleId: common_1.IdSchema.nullable(),
    docType: exports.ApprovalRuleDocTypeSchema,
    docId: common_1.IdSchema,
    docNo: zod_1.z.string().min(1).max(64),
    amount: common_1.MoneySchema,
    status: exports.ApprovalInstanceStatusSchema,
    currentLevel: zod_1.z.number().int().positive(),
    totalLevels: zod_1.z.number().int().positive(),
    levels: zod_1.z.array(exports.ApprovalLevelSchema).min(1).max(5),
    createdAt: zod_1.z.string(),
    updatedAt: zod_1.z.string(),
    decidedAt: zod_1.z.string().nullable(),
});
exports.ApprovalInstancePageSchema = (0, common_1.pageResult)(exports.ApprovalInstanceSchema);
/** 审批记录：每一次通过/驳回落一条（谁、何时、第几级、意见），只增不改 */
exports.ApprovalRecordSchema = zod_1.z.object({
    id: common_1.IdSchema,
    tenantId: common_1.IdSchema,
    instanceId: common_1.IdSchema,
    docType: exports.ApprovalRuleDocTypeSchema,
    docId: common_1.IdSchema,
    level: zod_1.z.number().int().positive(),
    action: zod_1.z.enum(['approved', 'rejected']),
    actorUsername: zod_1.z.string().min(1),
    actorRoles: zod_1.z.array(iam_1.RoleSchema),
    comment: zod_1.z.string().max(500).nullable(),
    createdAt: zod_1.z.string(),
});
exports.ApprovalRecordPageSchema = (0, common_1.pageResult)(exports.ApprovalRecordSchema);
/**
 * PATCH /approvals/:id 的 body：对当前级做通过/驳回（RESTful，零动作端点）。
 * 驳回必须带 comment（原因）；越级/非当前级审批人由后端 403 拒绝。
 */
exports.UpdateApprovalRequestSchema = zod_1.z
    .object({
    status: zod_1.z.enum(['approved', 'rejected']),
    comment: zod_1.z.string().min(1).max(500).optional(),
})
    .superRefine((v, ctx) => {
    if (v.status === 'rejected' && v.comment === undefined) {
        ctx.addIssue({
            code: zod_1.z.ZodIssueCode.custom,
            message: '驳回原因不能为空',
            path: ['comment'],
        });
    }
});
/** GET /approvals 查询：mine=true 只看当前登录账号能审的当前级（待我审批） */
exports.ApprovalListQuerySchema = zod_1.z.object({
    docType: exports.ApprovalRuleDocTypeSchema.optional(),
    docId: common_1.IdSchema.optional(),
    status: exports.ApprovalInstanceStatusSchema.optional(),
    mine: zod_1.z.enum(['true', 'false']).optional(),
});
