import { z } from 'zod';
/**
 * 审批流（2026-12-12 扩展）：多单据类型 + 多级顺序审批。
 * 纳入：采购单（提交后审）、销售订单（确认前审）、付款单（确认前审）——三者都是
 * “内部承诺/资金流出”节点。收款单不纳入（资金流入，确认是入账动作而非承诺）；
 * 报价单不纳入（确认是客户接受报价的外部状态，不是内部审批）。
 */
export declare const ApprovalRuleDocTypeSchema: z.ZodEnum<["purchase_order", "sales_order", "payment_voucher"]>;
export type ApprovalRuleDocType = z.infer<typeof ApprovalRuleDocTypeSchema>;
/**
 * 一级审批人：以角色和/或权限点表达，至少给一项；两项都给时须同时满足。
 * 例：一级 { approverRole: 'sales' }（主管岗暂以 sales 角色代）、
 * 二级 { approverRole: 'admin' }；或 { permission: 'finance.payments:edit' }。
 */
export declare const ApprovalLevelSchema: z.ZodEffects<z.ZodObject<{
    approverRole: z.ZodOptional<z.ZodEnum<["admin", "sales", "readonly"]>>;
    permission: z.ZodOptional<z.ZodEnum<[import("./permission").PermissionKey, ...import("./permission").PermissionKey[]]>>;
}, "strip", z.ZodTypeAny, {
    permission?: import("./permission").PermissionKey | undefined;
    approverRole?: "admin" | "sales" | "readonly" | undefined;
}, {
    permission?: import("./permission").PermissionKey | undefined;
    approverRole?: "admin" | "sales" | "readonly" | undefined;
}>, {
    permission?: import("./permission").PermissionKey | undefined;
    approverRole?: "admin" | "sales" | "readonly" | undefined;
}, {
    permission?: import("./permission").PermissionKey | undefined;
    approverRole?: "admin" | "sales" | "readonly" | undefined;
}>;
export type ApprovalLevel = z.infer<typeof ApprovalLevelSchema>;
/**
 * 审批规则：每种单据一条；单据金额 ≥ 门槛时命中，按 levels 顺序逐级审批，
 * 任一级驳回即终止，全部通过单据才进入下一状态；未命中走原流程。
 * approverRole 为兼容旧字段：取最后一级的角色（无角色时为 admin），新逻辑以 levels 为准。
 */
export declare const ApprovalRuleSchema: z.ZodObject<{
    id: z.ZodString;
    tenantId: z.ZodString;
    docType: z.ZodEnum<["purchase_order", "sales_order", "payment_voucher"]>;
    thresholdAmount: z.ZodObject<{
        amount: z.ZodNumber;
        currency: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        amount: number;
        currency: string;
    }, {
        amount: number;
        currency: string;
    }>;
    approverRole: z.ZodEnum<["admin", "sales", "readonly"]>;
    levels: z.ZodArray<z.ZodEffects<z.ZodObject<{
        approverRole: z.ZodOptional<z.ZodEnum<["admin", "sales", "readonly"]>>;
        permission: z.ZodOptional<z.ZodEnum<[import("./permission").PermissionKey, ...import("./permission").PermissionKey[]]>>;
    }, "strip", z.ZodTypeAny, {
        permission?: import("./permission").PermissionKey | undefined;
        approverRole?: "admin" | "sales" | "readonly" | undefined;
    }, {
        permission?: import("./permission").PermissionKey | undefined;
        approverRole?: "admin" | "sales" | "readonly" | undefined;
    }>, {
        permission?: import("./permission").PermissionKey | undefined;
        approverRole?: "admin" | "sales" | "readonly" | undefined;
    }, {
        permission?: import("./permission").PermissionKey | undefined;
        approverRole?: "admin" | "sales" | "readonly" | undefined;
    }>, "many">;
    enabled: z.ZodBoolean;
    createdAt: z.ZodString;
    updatedAt: z.ZodString;
}, "strip", z.ZodTypeAny, {
    id: string;
    tenantId: string;
    createdAt: string;
    updatedAt: string;
    enabled: boolean;
    docType: "purchase_order" | "sales_order" | "payment_voucher";
    approverRole: "admin" | "sales" | "readonly";
    thresholdAmount: {
        amount: number;
        currency: string;
    };
    levels: {
        permission?: import("./permission").PermissionKey | undefined;
        approverRole?: "admin" | "sales" | "readonly" | undefined;
    }[];
}, {
    id: string;
    tenantId: string;
    createdAt: string;
    updatedAt: string;
    enabled: boolean;
    docType: "purchase_order" | "sales_order" | "payment_voucher";
    approverRole: "admin" | "sales" | "readonly";
    thresholdAmount: {
        amount: number;
        currency: string;
    };
    levels: {
        permission?: import("./permission").PermissionKey | undefined;
        approverRole?: "admin" | "sales" | "readonly" | undefined;
    }[];
}>;
export type ApprovalRule = z.infer<typeof ApprovalRuleSchema>;
export declare const UpdateApprovalRuleRequestSchema: z.ZodEffects<z.ZodObject<{
    thresholdAmount: z.ZodOptional<z.ZodObject<{
        amount: z.ZodNumber;
        currency: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        amount: number;
        currency: string;
    }, {
        amount: number;
        currency: string;
    }>>;
    enabled: z.ZodOptional<z.ZodBoolean>;
    levels: z.ZodOptional<z.ZodArray<z.ZodEffects<z.ZodObject<{
        approverRole: z.ZodOptional<z.ZodEnum<["admin", "sales", "readonly"]>>;
        permission: z.ZodOptional<z.ZodEnum<[import("./permission").PermissionKey, ...import("./permission").PermissionKey[]]>>;
    }, "strip", z.ZodTypeAny, {
        permission?: import("./permission").PermissionKey | undefined;
        approverRole?: "admin" | "sales" | "readonly" | undefined;
    }, {
        permission?: import("./permission").PermissionKey | undefined;
        approverRole?: "admin" | "sales" | "readonly" | undefined;
    }>, {
        permission?: import("./permission").PermissionKey | undefined;
        approverRole?: "admin" | "sales" | "readonly" | undefined;
    }, {
        permission?: import("./permission").PermissionKey | undefined;
        approverRole?: "admin" | "sales" | "readonly" | undefined;
    }>, "many">>;
}, "strip", z.ZodTypeAny, {
    enabled?: boolean | undefined;
    thresholdAmount?: {
        amount: number;
        currency: string;
    } | undefined;
    levels?: {
        permission?: import("./permission").PermissionKey | undefined;
        approverRole?: "admin" | "sales" | "readonly" | undefined;
    }[] | undefined;
}, {
    enabled?: boolean | undefined;
    thresholdAmount?: {
        amount: number;
        currency: string;
    } | undefined;
    levels?: {
        permission?: import("./permission").PermissionKey | undefined;
        approverRole?: "admin" | "sales" | "readonly" | undefined;
    }[] | undefined;
}>, {
    enabled?: boolean | undefined;
    thresholdAmount?: {
        amount: number;
        currency: string;
    } | undefined;
    levels?: {
        permission?: import("./permission").PermissionKey | undefined;
        approverRole?: "admin" | "sales" | "readonly" | undefined;
    }[] | undefined;
}, {
    enabled?: boolean | undefined;
    thresholdAmount?: {
        amount: number;
        currency: string;
    } | undefined;
    levels?: {
        permission?: import("./permission").PermissionKey | undefined;
        approverRole?: "admin" | "sales" | "readonly" | undefined;
    }[] | undefined;
}>;
export type UpdateApprovalRuleRequest = z.infer<typeof UpdateApprovalRuleRequestSchema>;
/** 新建审批规则：每种单据只有一条，同 docType 已有规则时服务端报 409；levels 缺省为一级管理员 */
export declare const CreateApprovalRuleRequestSchema: z.ZodObject<{
    docType: z.ZodEnum<["purchase_order", "sales_order", "payment_voucher"]>;
    thresholdAmount: z.ZodObject<{
        amount: z.ZodNumber;
        currency: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        amount: number;
        currency: string;
    }, {
        amount: number;
        currency: string;
    }>;
    enabled: z.ZodBoolean;
    levels: z.ZodOptional<z.ZodArray<z.ZodEffects<z.ZodObject<{
        approverRole: z.ZodOptional<z.ZodEnum<["admin", "sales", "readonly"]>>;
        permission: z.ZodOptional<z.ZodEnum<[import("./permission").PermissionKey, ...import("./permission").PermissionKey[]]>>;
    }, "strip", z.ZodTypeAny, {
        permission?: import("./permission").PermissionKey | undefined;
        approverRole?: "admin" | "sales" | "readonly" | undefined;
    }, {
        permission?: import("./permission").PermissionKey | undefined;
        approverRole?: "admin" | "sales" | "readonly" | undefined;
    }>, {
        permission?: import("./permission").PermissionKey | undefined;
        approverRole?: "admin" | "sales" | "readonly" | undefined;
    }, {
        permission?: import("./permission").PermissionKey | undefined;
        approverRole?: "admin" | "sales" | "readonly" | undefined;
    }>, "many">>;
}, "strip", z.ZodTypeAny, {
    enabled: boolean;
    docType: "purchase_order" | "sales_order" | "payment_voucher";
    thresholdAmount: {
        amount: number;
        currency: string;
    };
    levels?: {
        permission?: import("./permission").PermissionKey | undefined;
        approverRole?: "admin" | "sales" | "readonly" | undefined;
    }[] | undefined;
}, {
    enabled: boolean;
    docType: "purchase_order" | "sales_order" | "payment_voucher";
    thresholdAmount: {
        amount: number;
        currency: string;
    };
    levels?: {
        permission?: import("./permission").PermissionKey | undefined;
        approverRole?: "admin" | "sales" | "readonly" | undefined;
    }[] | undefined;
}>;
export type CreateApprovalRuleRequest = z.infer<typeof CreateApprovalRuleRequestSchema>;
/** 审批实例状态：pending 审批中 / approved 全过 / rejected 任一级驳回终止 / cancelled 单据取消或作废时终止 */
export declare const ApprovalInstanceStatusSchema: z.ZodEnum<["pending", "approved", "rejected", "cancelled"]>;
export type ApprovalInstanceStatus = z.infer<typeof ApprovalInstanceStatusSchema>;
/**
 * 审批实例：单据命中规则进入审批时生成，levels 为生成时的规则快照
 * （之后改规则不影响已在途的审批）。currentLevel 为当前待审级（1 起），
 * 全部通过后 currentLevel = totalLevels。
 */
export declare const ApprovalInstanceSchema: z.ZodObject<{
    id: z.ZodString;
    tenantId: z.ZodString;
    ruleId: z.ZodNullable<z.ZodString>;
    docType: z.ZodEnum<["purchase_order", "sales_order", "payment_voucher"]>;
    docId: z.ZodString;
    docNo: z.ZodString;
    amount: z.ZodObject<{
        amount: z.ZodNumber;
        currency: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        amount: number;
        currency: string;
    }, {
        amount: number;
        currency: string;
    }>;
    status: z.ZodEnum<["pending", "approved", "rejected", "cancelled"]>;
    currentLevel: z.ZodNumber;
    totalLevels: z.ZodNumber;
    levels: z.ZodArray<z.ZodEffects<z.ZodObject<{
        approverRole: z.ZodOptional<z.ZodEnum<["admin", "sales", "readonly"]>>;
        permission: z.ZodOptional<z.ZodEnum<[import("./permission").PermissionKey, ...import("./permission").PermissionKey[]]>>;
    }, "strip", z.ZodTypeAny, {
        permission?: import("./permission").PermissionKey | undefined;
        approverRole?: "admin" | "sales" | "readonly" | undefined;
    }, {
        permission?: import("./permission").PermissionKey | undefined;
        approverRole?: "admin" | "sales" | "readonly" | undefined;
    }>, {
        permission?: import("./permission").PermissionKey | undefined;
        approverRole?: "admin" | "sales" | "readonly" | undefined;
    }, {
        permission?: import("./permission").PermissionKey | undefined;
        approverRole?: "admin" | "sales" | "readonly" | undefined;
    }>, "many">;
    createdAt: z.ZodString;
    updatedAt: z.ZodString;
    decidedAt: z.ZodNullable<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    status: "cancelled" | "approved" | "rejected" | "pending";
    amount: {
        amount: number;
        currency: string;
    };
    id: string;
    tenantId: string;
    createdAt: string;
    updatedAt: string;
    docType: "purchase_order" | "sales_order" | "payment_voucher";
    docId: string;
    levels: {
        permission?: import("./permission").PermissionKey | undefined;
        approverRole?: "admin" | "sales" | "readonly" | undefined;
    }[];
    ruleId: string | null;
    docNo: string;
    currentLevel: number;
    totalLevels: number;
    decidedAt: string | null;
}, {
    status: "cancelled" | "approved" | "rejected" | "pending";
    amount: {
        amount: number;
        currency: string;
    };
    id: string;
    tenantId: string;
    createdAt: string;
    updatedAt: string;
    docType: "purchase_order" | "sales_order" | "payment_voucher";
    docId: string;
    levels: {
        permission?: import("./permission").PermissionKey | undefined;
        approverRole?: "admin" | "sales" | "readonly" | undefined;
    }[];
    ruleId: string | null;
    docNo: string;
    currentLevel: number;
    totalLevels: number;
    decidedAt: string | null;
}>;
export type ApprovalInstance = z.infer<typeof ApprovalInstanceSchema>;
export declare const ApprovalInstancePageSchema: z.ZodObject<{
    items: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        tenantId: z.ZodString;
        ruleId: z.ZodNullable<z.ZodString>;
        docType: z.ZodEnum<["purchase_order", "sales_order", "payment_voucher"]>;
        docId: z.ZodString;
        docNo: z.ZodString;
        amount: z.ZodObject<{
            amount: z.ZodNumber;
            currency: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            amount: number;
            currency: string;
        }, {
            amount: number;
            currency: string;
        }>;
        status: z.ZodEnum<["pending", "approved", "rejected", "cancelled"]>;
        currentLevel: z.ZodNumber;
        totalLevels: z.ZodNumber;
        levels: z.ZodArray<z.ZodEffects<z.ZodObject<{
            approverRole: z.ZodOptional<z.ZodEnum<["admin", "sales", "readonly"]>>;
            permission: z.ZodOptional<z.ZodEnum<[import("./permission").PermissionKey, ...import("./permission").PermissionKey[]]>>;
        }, "strip", z.ZodTypeAny, {
            permission?: import("./permission").PermissionKey | undefined;
            approverRole?: "admin" | "sales" | "readonly" | undefined;
        }, {
            permission?: import("./permission").PermissionKey | undefined;
            approverRole?: "admin" | "sales" | "readonly" | undefined;
        }>, {
            permission?: import("./permission").PermissionKey | undefined;
            approverRole?: "admin" | "sales" | "readonly" | undefined;
        }, {
            permission?: import("./permission").PermissionKey | undefined;
            approverRole?: "admin" | "sales" | "readonly" | undefined;
        }>, "many">;
        createdAt: z.ZodString;
        updatedAt: z.ZodString;
        decidedAt: z.ZodNullable<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        status: "cancelled" | "approved" | "rejected" | "pending";
        amount: {
            amount: number;
            currency: string;
        };
        id: string;
        tenantId: string;
        createdAt: string;
        updatedAt: string;
        docType: "purchase_order" | "sales_order" | "payment_voucher";
        docId: string;
        levels: {
            permission?: import("./permission").PermissionKey | undefined;
            approverRole?: "admin" | "sales" | "readonly" | undefined;
        }[];
        ruleId: string | null;
        docNo: string;
        currentLevel: number;
        totalLevels: number;
        decidedAt: string | null;
    }, {
        status: "cancelled" | "approved" | "rejected" | "pending";
        amount: {
            amount: number;
            currency: string;
        };
        id: string;
        tenantId: string;
        createdAt: string;
        updatedAt: string;
        docType: "purchase_order" | "sales_order" | "payment_voucher";
        docId: string;
        levels: {
            permission?: import("./permission").PermissionKey | undefined;
            approverRole?: "admin" | "sales" | "readonly" | undefined;
        }[];
        ruleId: string | null;
        docNo: string;
        currentLevel: number;
        totalLevels: number;
        decidedAt: string | null;
    }>, "many">;
    total: z.ZodNumber;
    page: z.ZodNumber;
    pageSize: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    page: number;
    pageSize: number;
    items: {
        status: "cancelled" | "approved" | "rejected" | "pending";
        amount: {
            amount: number;
            currency: string;
        };
        id: string;
        tenantId: string;
        createdAt: string;
        updatedAt: string;
        docType: "purchase_order" | "sales_order" | "payment_voucher";
        docId: string;
        levels: {
            permission?: import("./permission").PermissionKey | undefined;
            approverRole?: "admin" | "sales" | "readonly" | undefined;
        }[];
        ruleId: string | null;
        docNo: string;
        currentLevel: number;
        totalLevels: number;
        decidedAt: string | null;
    }[];
    total: number;
}, {
    page: number;
    pageSize: number;
    items: {
        status: "cancelled" | "approved" | "rejected" | "pending";
        amount: {
            amount: number;
            currency: string;
        };
        id: string;
        tenantId: string;
        createdAt: string;
        updatedAt: string;
        docType: "purchase_order" | "sales_order" | "payment_voucher";
        docId: string;
        levels: {
            permission?: import("./permission").PermissionKey | undefined;
            approverRole?: "admin" | "sales" | "readonly" | undefined;
        }[];
        ruleId: string | null;
        docNo: string;
        currentLevel: number;
        totalLevels: number;
        decidedAt: string | null;
    }[];
    total: number;
}>;
export type ApprovalInstancePage = z.infer<typeof ApprovalInstancePageSchema>;
/** 审批记录：每一次通过/驳回落一条（谁、何时、第几级、意见），只增不改 */
export declare const ApprovalRecordSchema: z.ZodObject<{
    id: z.ZodString;
    tenantId: z.ZodString;
    instanceId: z.ZodString;
    docType: z.ZodEnum<["purchase_order", "sales_order", "payment_voucher"]>;
    docId: z.ZodString;
    level: z.ZodNumber;
    action: z.ZodEnum<["approved", "rejected"]>;
    actorUsername: z.ZodString;
    actorRoles: z.ZodArray<z.ZodEnum<["admin", "sales", "readonly"]>, "many">;
    comment: z.ZodNullable<z.ZodString>;
    createdAt: z.ZodString;
}, "strip", z.ZodTypeAny, {
    id: string;
    tenantId: string;
    createdAt: string;
    comment: string | null;
    level: number;
    docType: "purchase_order" | "sales_order" | "payment_voucher";
    docId: string;
    action: "approved" | "rejected";
    instanceId: string;
    actorUsername: string;
    actorRoles: ("admin" | "sales" | "readonly")[];
}, {
    id: string;
    tenantId: string;
    createdAt: string;
    comment: string | null;
    level: number;
    docType: "purchase_order" | "sales_order" | "payment_voucher";
    docId: string;
    action: "approved" | "rejected";
    instanceId: string;
    actorUsername: string;
    actorRoles: ("admin" | "sales" | "readonly")[];
}>;
export type ApprovalRecord = z.infer<typeof ApprovalRecordSchema>;
export declare const ApprovalRecordPageSchema: z.ZodObject<{
    items: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        tenantId: z.ZodString;
        instanceId: z.ZodString;
        docType: z.ZodEnum<["purchase_order", "sales_order", "payment_voucher"]>;
        docId: z.ZodString;
        level: z.ZodNumber;
        action: z.ZodEnum<["approved", "rejected"]>;
        actorUsername: z.ZodString;
        actorRoles: z.ZodArray<z.ZodEnum<["admin", "sales", "readonly"]>, "many">;
        comment: z.ZodNullable<z.ZodString>;
        createdAt: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        id: string;
        tenantId: string;
        createdAt: string;
        comment: string | null;
        level: number;
        docType: "purchase_order" | "sales_order" | "payment_voucher";
        docId: string;
        action: "approved" | "rejected";
        instanceId: string;
        actorUsername: string;
        actorRoles: ("admin" | "sales" | "readonly")[];
    }, {
        id: string;
        tenantId: string;
        createdAt: string;
        comment: string | null;
        level: number;
        docType: "purchase_order" | "sales_order" | "payment_voucher";
        docId: string;
        action: "approved" | "rejected";
        instanceId: string;
        actorUsername: string;
        actorRoles: ("admin" | "sales" | "readonly")[];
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
        createdAt: string;
        comment: string | null;
        level: number;
        docType: "purchase_order" | "sales_order" | "payment_voucher";
        docId: string;
        action: "approved" | "rejected";
        instanceId: string;
        actorUsername: string;
        actorRoles: ("admin" | "sales" | "readonly")[];
    }[];
    total: number;
}, {
    page: number;
    pageSize: number;
    items: {
        id: string;
        tenantId: string;
        createdAt: string;
        comment: string | null;
        level: number;
        docType: "purchase_order" | "sales_order" | "payment_voucher";
        docId: string;
        action: "approved" | "rejected";
        instanceId: string;
        actorUsername: string;
        actorRoles: ("admin" | "sales" | "readonly")[];
    }[];
    total: number;
}>;
export type ApprovalRecordPage = z.infer<typeof ApprovalRecordPageSchema>;
/**
 * PATCH /approvals/:id 的 body：对当前级做通过/驳回（RESTful，零动作端点）。
 * 驳回必须带 comment（原因）；越级/非当前级审批人由后端 403 拒绝。
 */
export declare const UpdateApprovalRequestSchema: z.ZodEffects<z.ZodObject<{
    status: z.ZodEnum<["approved", "rejected"]>;
    comment: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    status: "approved" | "rejected";
    comment?: string | undefined;
}, {
    status: "approved" | "rejected";
    comment?: string | undefined;
}>, {
    status: "approved" | "rejected";
    comment?: string | undefined;
}, {
    status: "approved" | "rejected";
    comment?: string | undefined;
}>;
export type UpdateApprovalRequest = z.infer<typeof UpdateApprovalRequestSchema>;
/** GET /approvals 查询：mine=true 只看当前登录账号能审的当前级（待我审批） */
export declare const ApprovalListQuerySchema: z.ZodObject<{
    docType: z.ZodOptional<z.ZodEnum<["purchase_order", "sales_order", "payment_voucher"]>>;
    docId: z.ZodOptional<z.ZodString>;
    status: z.ZodOptional<z.ZodEnum<["pending", "approved", "rejected", "cancelled"]>>;
    mine: z.ZodOptional<z.ZodEnum<["true", "false"]>>;
}, "strip", z.ZodTypeAny, {
    status?: "cancelled" | "approved" | "rejected" | "pending" | undefined;
    docType?: "purchase_order" | "sales_order" | "payment_voucher" | undefined;
    docId?: string | undefined;
    mine?: "true" | "false" | undefined;
}, {
    status?: "cancelled" | "approved" | "rejected" | "pending" | undefined;
    docType?: "purchase_order" | "sales_order" | "payment_voucher" | undefined;
    docId?: string | undefined;
    mine?: "true" | "false" | undefined;
}>;
export type ApprovalListQuery = z.infer<typeof ApprovalListQuerySchema>;
