import { z } from 'zod';
import { IdSchema, MoneySchema, pageResult } from './common';
import { RoleSchema } from './iam';
import { PermissionKeySchema } from './permission';

/**
 * 审批流（2026-12-12 扩展）：多单据类型 + 多级顺序审批。
 * 纳入：采购单（提交后审）、销售订单（确认前审）、付款单（确认前审）——三者都是
 * “内部承诺/资金流出”节点。收款单不纳入（资金流入，确认是入账动作而非承诺）；
 * 报价单不纳入（确认是客户接受报价的外部状态，不是内部审批）。
 */
export const ApprovalRuleDocTypeSchema = z.enum(['purchase_order', 'sales_order', 'payment_voucher']);
export type ApprovalRuleDocType = z.infer<typeof ApprovalRuleDocTypeSchema>;

/**
 * 一级审批人：以角色和/或权限点表达，至少给一项；两项都给时须同时满足。
 * 例：一级 { approverRole: 'sales' }（主管岗暂以 sales 角色代）、
 * 二级 { approverRole: 'admin' }；或 { permission: 'finance.payments:edit' }。
 */
export const ApprovalLevelSchema = z
  .object({
    approverRole: RoleSchema.optional(),
    permission: PermissionKeySchema.optional(),
  })
  .refine((v) => v.approverRole !== undefined || v.permission !== undefined, {
    message: '每一级至少指定审批角色或权限点',
  });
export type ApprovalLevel = z.infer<typeof ApprovalLevelSchema>;

/**
 * 审批规则：每种单据一条；单据金额 ≥ 门槛时命中，按 levels 顺序逐级审批，
 * 任一级驳回即终止，全部通过单据才进入下一状态；未命中走原流程。
 * approverRole 为兼容旧字段：取最后一级的角色（无角色时为 admin），新逻辑以 levels 为准。
 */
export const ApprovalRuleSchema = z.object({
  id: IdSchema,
  tenantId: IdSchema,
  docType: ApprovalRuleDocTypeSchema,
  thresholdAmount: MoneySchema,
  approverRole: RoleSchema,
  levels: z.array(ApprovalLevelSchema).min(1).max(5),
  enabled: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type ApprovalRule = z.infer<typeof ApprovalRuleSchema>;

export const UpdateApprovalRuleRequestSchema = z
  .object({
    thresholdAmount: MoneySchema.optional(),
    enabled: z.boolean().optional(),
    levels: z.array(ApprovalLevelSchema).min(1).max(5).optional(),
  })
  .refine(
    (v) => v.thresholdAmount !== undefined || v.enabled !== undefined || v.levels !== undefined,
    { message: '至少改一项' },
  );
export type UpdateApprovalRuleRequest = z.infer<typeof UpdateApprovalRuleRequestSchema>;

/** 新建审批规则：每种单据只有一条，同 docType 已有规则时服务端报 409；levels 缺省为一级管理员 */
export const CreateApprovalRuleRequestSchema = z.object({
  docType: ApprovalRuleDocTypeSchema,
  thresholdAmount: MoneySchema,
  enabled: z.boolean(),
  levels: z.array(ApprovalLevelSchema).min(1).max(5).optional(),
});
export type CreateApprovalRuleRequest = z.infer<typeof CreateApprovalRuleRequestSchema>;

/** 审批实例状态：pending 审批中 / approved 全过 / rejected 任一级驳回终止 / cancelled 单据取消或作废时终止 */
export const ApprovalInstanceStatusSchema = z.enum(['pending', 'approved', 'rejected', 'cancelled']);
export type ApprovalInstanceStatus = z.infer<typeof ApprovalInstanceStatusSchema>;

/**
 * 审批实例：单据命中规则进入审批时生成，levels 为生成时的规则快照
 * （之后改规则不影响已在途的审批）。currentLevel 为当前待审级（1 起），
 * 全部通过后 currentLevel = totalLevels。
 */
export const ApprovalInstanceSchema = z.object({
  id: IdSchema,
  tenantId: IdSchema,
  ruleId: IdSchema.nullable(),
  docType: ApprovalRuleDocTypeSchema,
  docId: IdSchema,
  docNo: z.string().min(1).max(64),
  amount: MoneySchema,
  status: ApprovalInstanceStatusSchema,
  currentLevel: z.number().int().positive(),
  totalLevels: z.number().int().positive(),
  levels: z.array(ApprovalLevelSchema).min(1).max(5),
  createdAt: z.string(),
  updatedAt: z.string(),
  decidedAt: z.string().nullable(),
});
export type ApprovalInstance = z.infer<typeof ApprovalInstanceSchema>;

export const ApprovalInstancePageSchema = pageResult(ApprovalInstanceSchema);
export type ApprovalInstancePage = z.infer<typeof ApprovalInstancePageSchema>;

/** 审批记录：每一次通过/驳回落一条（谁、何时、第几级、意见），只增不改 */
export const ApprovalRecordSchema = z.object({
  id: IdSchema,
  tenantId: IdSchema,
  instanceId: IdSchema,
  docType: ApprovalRuleDocTypeSchema,
  docId: IdSchema,
  level: z.number().int().positive(),
  action: z.enum(['approved', 'rejected']),
  actorUsername: z.string().min(1),
  actorRoles: z.array(RoleSchema),
  comment: z.string().max(500).nullable(),
  createdAt: z.string(),
});
export type ApprovalRecord = z.infer<typeof ApprovalRecordSchema>;

export const ApprovalRecordPageSchema = pageResult(ApprovalRecordSchema);
export type ApprovalRecordPage = z.infer<typeof ApprovalRecordPageSchema>;

/**
 * PATCH /approvals/:id 的 body：对当前级做通过/驳回（RESTful，零动作端点）。
 * 驳回必须带 comment（原因）；越级/非当前级审批人由后端 403 拒绝。
 */
export const UpdateApprovalRequestSchema = z
  .object({
    status: z.enum(['approved', 'rejected']),
    comment: z.string().min(1).max(500).optional(),
  })
  .superRefine((v, ctx) => {
    if (v.status === 'rejected' && v.comment === undefined) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: '驳回原因不能为空',
        path: ['comment'],
      });
    }
  });
export type UpdateApprovalRequest = z.infer<typeof UpdateApprovalRequestSchema>;

/** GET /approvals 查询：mine=true 只看当前登录账号能审的当前级（待我审批） */
export const ApprovalListQuerySchema = z.object({
  docType: ApprovalRuleDocTypeSchema.optional(),
  docId: IdSchema.optional(),
  status: ApprovalInstanceStatusSchema.optional(),
  mine: z.enum(['true', 'false']).optional(),
});
export type ApprovalListQuery = z.infer<typeof ApprovalListQuerySchema>;
