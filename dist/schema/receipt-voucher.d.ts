import { z } from 'zod';
/** 收款方式：银行转账 / 现金 / 余额（余额指客户预存余额抵扣，见余额规则） */
export declare const ReceiptMethodSchema: z.ZodEnum<["bank", "cash", "balance"]>;
export type ReceiptMethod = z.infer<typeof ReceiptMethodSchema>;
/** 收款单：draft -> confirmed -> voided；draft -> voided */
export declare const ReceiptVoucherStatusSchema: z.ZodEnum<["draft", "confirmed", "voided"]>;
export type ReceiptVoucherStatus = z.infer<typeof ReceiptVoucherStatusSchema>;
/**
 * 显式状态机：作废只从草稿或已确认走，由后端控；voided 为终态。
 * 核销不改状态（核销只针对已确认单据，由后端校验），只改 allocatedAmount 派生值。
 */
export declare const RECEIPT_VOUCHER_TRANSITIONS: Record<ReceiptVoucherStatus, readonly ReceiptVoucherStatus[]>;
/**
 * 核销记录：收款单 / 付款单共用，一条记录 = 一次核销动作。
 * 定义在这里、付款单引用：它只有 6 个字段，单独成文件过碎；
 * 放 dashboard.ts 也不合适——dashboard 是聚合/报表契约，不是单据写模型。
 * docType 区分方向：'receipt' 核销到销售订单，'payment' 核销到采购订单。
 */
export declare const AllocationDocTypeSchema: z.ZodEnum<["receipt", "payment"]>;
export type AllocationDocType = z.infer<typeof AllocationDocTypeSchema>;
export declare const AllocationSchema: z.ZodObject<{
    id: z.ZodString;
    tenantId: z.ZodString;
    docType: z.ZodEnum<["receipt", "payment"]>;
    /** 被核销的单据 id：收款单或付款单的 id */
    docId: z.ZodString;
    /** 销售订单或采购订单的 id（按 docType 定） */
    orderId: z.ZodString;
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
    createdAt: z.ZodString;
}, "strip", z.ZodTypeAny, {
    amount: {
        amount: number;
        currency: string;
    };
    id: string;
    tenantId: string;
    createdAt: string;
    orderId: string;
    docType: "receipt" | "payment";
    docId: string;
}, {
    amount: {
        amount: number;
        currency: string;
    };
    id: string;
    tenantId: string;
    createdAt: string;
    orderId: string;
    docType: "receipt" | "payment";
    docId: string;
}>;
export type Allocation = z.infer<typeof AllocationSchema>;
export declare const AllocationPageSchema: z.ZodObject<{
    items: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        tenantId: z.ZodString;
        docType: z.ZodEnum<["receipt", "payment"]>;
        /** 被核销的单据 id：收款单或付款单的 id */
        docId: z.ZodString;
        /** 销售订单或采购订单的 id（按 docType 定） */
        orderId: z.ZodString;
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
        createdAt: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        amount: {
            amount: number;
            currency: string;
        };
        id: string;
        tenantId: string;
        createdAt: string;
        orderId: string;
        docType: "receipt" | "payment";
        docId: string;
    }, {
        amount: {
            amount: number;
            currency: string;
        };
        id: string;
        tenantId: string;
        createdAt: string;
        orderId: string;
        docType: "receipt" | "payment";
        docId: string;
    }>, "many">;
    total: z.ZodNumber;
    page: z.ZodNumber;
    pageSize: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    page: number;
    pageSize: number;
    items: {
        amount: {
            amount: number;
            currency: string;
        };
        id: string;
        tenantId: string;
        createdAt: string;
        orderId: string;
        docType: "receipt" | "payment";
        docId: string;
    }[];
    total: number;
}, {
    page: number;
    pageSize: number;
    items: {
        amount: {
            amount: number;
            currency: string;
        };
        id: string;
        tenantId: string;
        createdAt: string;
        orderId: string;
        docType: "receipt" | "payment";
        docId: string;
    }[];
    total: number;
}>;
export type AllocationPage = z.infer<typeof AllocationPageSchema>;
/**
 * 收款单：一张单可多次核销（部分核销），累计核销不超过单据金额（服务端校验）。
 * - 挂单收款：orderId 有值，customerId 为空时取订单的客户；
 * - 预收：orderId 为空，此时 customerId 必填（建单时校验，见 CreateReceiptVoucherRequestSchema）。
 * - 散客订单可能没客户：customerId 可空。
 */
export declare const ReceiptVoucherSchema: z.ZodObject<{
    id: z.ZodString;
    tenantId: z.ZodString;
    receiptNo: z.ZodString;
    /** 关联客户：可选可空，散客订单无客户时为 null */
    customerId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    /** 关联销售订单：预收不挂订单时为 null */
    orderId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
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
    method: z.ZodEnum<["bank", "cash", "balance"]>;
    status: z.ZodEnum<["draft", "confirmed", "voided"]>;
    remark: z.ZodOptional<z.ZodString>;
    createdAt: z.ZodString;
    /** 确认时间：未确认时为 null（写法照抄 invoice.ts 的 issuedAt） */
    confirmedAt: z.ZodNullable<z.ZodString>;
    /** 已核销总额：服务端派生填充（按核销记录汇总），未核销时不填 */
    allocatedAmount: z.ZodOptional<z.ZodObject<{
        amount: z.ZodNumber;
        currency: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        amount: number;
        currency: string;
    }, {
        amount: number;
        currency: string;
    }>>;
    /** 未核销金额 = amount − allocatedAmount：服务端派生填充，未核销时不填 */
    unallocatedAmount: z.ZodOptional<z.ZodObject<{
        amount: z.ZodNumber;
        currency: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        amount: number;
        currency: string;
    }, {
        amount: number;
        currency: string;
    }>>;
    /**
     * 本次确认自动生成的会计凭证号：仅确认（PATCH status=confirmed）的响应填充，
     * 供前端提示「凭证 记-xxxx 已自动生成」并跳转；列表 / 详情不填，不落库。
     */
    generatedVoucherNo: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    status: "draft" | "confirmed" | "voided";
    amount: {
        amount: number;
        currency: string;
    };
    id: string;
    tenantId: string;
    createdAt: string;
    receiptNo: string;
    method: "balance" | "bank" | "cash";
    confirmedAt: string | null;
    orderId?: string | null | undefined;
    customerId?: string | null | undefined;
    remark?: string | undefined;
    generatedVoucherNo?: string | undefined;
    allocatedAmount?: {
        amount: number;
        currency: string;
    } | undefined;
    unallocatedAmount?: {
        amount: number;
        currency: string;
    } | undefined;
}, {
    status: "draft" | "confirmed" | "voided";
    amount: {
        amount: number;
        currency: string;
    };
    id: string;
    tenantId: string;
    createdAt: string;
    receiptNo: string;
    method: "balance" | "bank" | "cash";
    confirmedAt: string | null;
    orderId?: string | null | undefined;
    customerId?: string | null | undefined;
    remark?: string | undefined;
    generatedVoucherNo?: string | undefined;
    allocatedAmount?: {
        amount: number;
        currency: string;
    } | undefined;
    unallocatedAmount?: {
        amount: number;
        currency: string;
    } | undefined;
}>;
export type ReceiptVoucher = z.infer<typeof ReceiptVoucherSchema>;
/**
 * 建收款单：金额必须大于 0（写法照抄 invoice.ts 的 Money 输入习惯）。
 * 校验规则（服务端执行，建单时校验）：
 * - 无 orderId 时 customerId 必填（预收必须挂客户）；
 * - 有 orderId 时 customerId 为空则取订单的客户。
 */
export declare const CreateReceiptVoucherRequestSchema: z.ZodEffects<z.ZodObject<{
    customerId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    orderId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    /** 收款金额（分）：必须大于 0 */
    amount: z.ZodEffects<z.ZodObject<{
        amount: z.ZodNumber;
        currency: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        amount: number;
        currency: string;
    }, {
        amount: number;
        currency: string;
    }>, {
        amount: number;
        currency: string;
    }, {
        amount: number;
        currency: string;
    }>;
    method: z.ZodEnum<["bank", "cash", "balance"]>;
    remark: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    amount: {
        amount: number;
        currency: string;
    };
    method: "balance" | "bank" | "cash";
    orderId?: string | null | undefined;
    customerId?: string | null | undefined;
    remark?: string | undefined;
}, {
    amount: {
        amount: number;
        currency: string;
    };
    method: "balance" | "bank" | "cash";
    orderId?: string | null | undefined;
    customerId?: string | null | undefined;
    remark?: string | undefined;
}>, {
    amount: {
        amount: number;
        currency: string;
    };
    method: "balance" | "bank" | "cash";
    orderId?: string | null | undefined;
    customerId?: string | null | undefined;
    remark?: string | undefined;
}, {
    amount: {
        amount: number;
        currency: string;
    };
    method: "balance" | "bank" | "cash";
    orderId?: string | null | undefined;
    customerId?: string | null | undefined;
    remark?: string | undefined;
}>;
export type CreateReceiptVoucherRequest = z.infer<typeof CreateReceiptVoucherRequestSchema>;
/** 核销输入（嵌套在 PATCH body 里）：关联订单 + 本次核销金额，金额必须大于 0 */
export declare const ReceiptAllocationInputSchema: z.ZodObject<{
    orderId: z.ZodString;
    amount: z.ZodEffects<z.ZodObject<{
        amount: z.ZodNumber;
        currency: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        amount: number;
        currency: string;
    }, {
        amount: number;
        currency: string;
    }>, {
        amount: number;
        currency: string;
    }, {
        amount: number;
        currency: string;
    }>;
}, "strip", z.ZodTypeAny, {
    amount: {
        amount: number;
        currency: string;
    };
    orderId: string;
}, {
    amount: {
        amount: number;
        currency: string;
    };
    orderId: string;
}>;
export type ReceiptAllocationInput = z.infer<typeof ReceiptAllocationInputSchema>;
/**
 * PATCH /finance/receipts/:id 的 body：确认 / 作废 / 核销三个操作共用一个 body（RESTful，
 * 不再为 confirm / void / allocate 各建动作端点与请求 schema）。
 * - 只改状态：{ status: 'confirmed' } 或 { status: 'voided' }；
 * - 做一次核销：{ allocation: { orderId, amount } }；
 * - status 与 allocation 同时带时 schema 上允许组合，是否合法由后端状态机校验
 *   （例如核销一般只针对已确认单据，草稿单核销由后端拒绝）。
 * - body 至少含 status 或 allocation 其中之一，空 body 由本 schema 拒绝。
 * 注意：status 只接受 confirmed / voided——草稿是建单时的初始状态，不可由 PATCH 回到草稿。
 */
export declare const UpdateReceiptVoucherRequestSchema: z.ZodEffects<z.ZodObject<{
    status: z.ZodOptional<z.ZodEnum<["confirmed", "voided"]>>;
    allocation: z.ZodOptional<z.ZodObject<{
        orderId: z.ZodString;
        amount: z.ZodEffects<z.ZodObject<{
            amount: z.ZodNumber;
            currency: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            amount: number;
            currency: string;
        }, {
            amount: number;
            currency: string;
        }>, {
            amount: number;
            currency: string;
        }, {
            amount: number;
            currency: string;
        }>;
    }, "strip", z.ZodTypeAny, {
        amount: {
            amount: number;
            currency: string;
        };
        orderId: string;
    }, {
        amount: {
            amount: number;
            currency: string;
        };
        orderId: string;
    }>>;
}, "strip", z.ZodTypeAny, {
    status?: "confirmed" | "voided" | undefined;
    allocation?: {
        amount: {
            amount: number;
            currency: string;
        };
        orderId: string;
    } | undefined;
}, {
    status?: "confirmed" | "voided" | undefined;
    allocation?: {
        amount: {
            amount: number;
            currency: string;
        };
        orderId: string;
    } | undefined;
}>, {
    status?: "confirmed" | "voided" | undefined;
    allocation?: {
        amount: {
            amount: number;
            currency: string;
        };
        orderId: string;
    } | undefined;
}, {
    status?: "confirmed" | "voided" | undefined;
    allocation?: {
        amount: {
            amount: number;
            currency: string;
        };
        orderId: string;
    } | undefined;
}>;
export type UpdateReceiptVoucherRequest = z.infer<typeof UpdateReceiptVoucherRequestSchema>;
export declare const ReceiptVoucherPageSchema: z.ZodObject<{
    items: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        tenantId: z.ZodString;
        receiptNo: z.ZodString;
        /** 关联客户：可选可空，散客订单无客户时为 null */
        customerId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        /** 关联销售订单：预收不挂订单时为 null */
        orderId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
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
        method: z.ZodEnum<["bank", "cash", "balance"]>;
        status: z.ZodEnum<["draft", "confirmed", "voided"]>;
        remark: z.ZodOptional<z.ZodString>;
        createdAt: z.ZodString;
        /** 确认时间：未确认时为 null（写法照抄 invoice.ts 的 issuedAt） */
        confirmedAt: z.ZodNullable<z.ZodString>;
        /** 已核销总额：服务端派生填充（按核销记录汇总），未核销时不填 */
        allocatedAmount: z.ZodOptional<z.ZodObject<{
            amount: z.ZodNumber;
            currency: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            amount: number;
            currency: string;
        }, {
            amount: number;
            currency: string;
        }>>;
        /** 未核销金额 = amount − allocatedAmount：服务端派生填充，未核销时不填 */
        unallocatedAmount: z.ZodOptional<z.ZodObject<{
            amount: z.ZodNumber;
            currency: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            amount: number;
            currency: string;
        }, {
            amount: number;
            currency: string;
        }>>;
        /**
         * 本次确认自动生成的会计凭证号：仅确认（PATCH status=confirmed）的响应填充，
         * 供前端提示「凭证 记-xxxx 已自动生成」并跳转；列表 / 详情不填，不落库。
         */
        generatedVoucherNo: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        status: "draft" | "confirmed" | "voided";
        amount: {
            amount: number;
            currency: string;
        };
        id: string;
        tenantId: string;
        createdAt: string;
        receiptNo: string;
        method: "balance" | "bank" | "cash";
        confirmedAt: string | null;
        orderId?: string | null | undefined;
        customerId?: string | null | undefined;
        remark?: string | undefined;
        generatedVoucherNo?: string | undefined;
        allocatedAmount?: {
            amount: number;
            currency: string;
        } | undefined;
        unallocatedAmount?: {
            amount: number;
            currency: string;
        } | undefined;
    }, {
        status: "draft" | "confirmed" | "voided";
        amount: {
            amount: number;
            currency: string;
        };
        id: string;
        tenantId: string;
        createdAt: string;
        receiptNo: string;
        method: "balance" | "bank" | "cash";
        confirmedAt: string | null;
        orderId?: string | null | undefined;
        customerId?: string | null | undefined;
        remark?: string | undefined;
        generatedVoucherNo?: string | undefined;
        allocatedAmount?: {
            amount: number;
            currency: string;
        } | undefined;
        unallocatedAmount?: {
            amount: number;
            currency: string;
        } | undefined;
    }>, "many">;
    total: z.ZodNumber;
    page: z.ZodNumber;
    pageSize: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    page: number;
    pageSize: number;
    items: {
        status: "draft" | "confirmed" | "voided";
        amount: {
            amount: number;
            currency: string;
        };
        id: string;
        tenantId: string;
        createdAt: string;
        receiptNo: string;
        method: "balance" | "bank" | "cash";
        confirmedAt: string | null;
        orderId?: string | null | undefined;
        customerId?: string | null | undefined;
        remark?: string | undefined;
        generatedVoucherNo?: string | undefined;
        allocatedAmount?: {
            amount: number;
            currency: string;
        } | undefined;
        unallocatedAmount?: {
            amount: number;
            currency: string;
        } | undefined;
    }[];
    total: number;
}, {
    page: number;
    pageSize: number;
    items: {
        status: "draft" | "confirmed" | "voided";
        amount: {
            amount: number;
            currency: string;
        };
        id: string;
        tenantId: string;
        createdAt: string;
        receiptNo: string;
        method: "balance" | "bank" | "cash";
        confirmedAt: string | null;
        orderId?: string | null | undefined;
        customerId?: string | null | undefined;
        remark?: string | undefined;
        generatedVoucherNo?: string | undefined;
        allocatedAmount?: {
            amount: number;
            currency: string;
        } | undefined;
        unallocatedAmount?: {
            amount: number;
            currency: string;
        } | undefined;
    }[];
    total: number;
}>;
export type ReceiptVoucherPage = z.infer<typeof ReceiptVoucherPageSchema>;
