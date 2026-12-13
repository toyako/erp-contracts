import { z } from 'zod';
/** 付款方式：银行转账 / 现金。供应商没有余额，**不要** balance（与收款单区分）。 */
export declare const PaymentMethodSchema: z.ZodEnum<["bank", "cash"]>;
export type PaymentMethod = z.infer<typeof PaymentMethodSchema>;
/** 付款单：draft -> confirmed -> voided；draft -> voided（与收款单同三态） */
export declare const PaymentVoucherStatusSchema: z.ZodEnum<["draft", "confirmed", "voided"]>;
export type PaymentVoucherStatus = z.infer<typeof PaymentVoucherStatusSchema>;
/** 显式状态机：作废只从草稿或已确认走，由后端控；voided 为终态（与收款单同款） */
export declare const PAYMENT_VOUCHER_TRANSITIONS: Record<PaymentVoucherStatus, readonly PaymentVoucherStatus[]>;
/**
 * 核销记录与收款单共用，唯一定义在 receipt-voucher.ts（AllocationSchema），
 * 这里不再重导出——index.ts 的 export * 会把两模块同名导出判为歧义而丢掉，
 * api / admin 统一从 receipt-voucher（或包根）import AllocationSchema。
 */
/**
 * 付款单：一张单可多次核销（部分核销），累计核销不超过单据金额（服务端校验）。
 * - 挂单付款：purchaseOrderId 有值，supplierId 为空时取采购单的供应商；
 * - 预付：purchaseOrderId 为空，此时 supplierId 必填（建单时校验，见 CreatePaymentVoucherRequestSchema）。
 * - supplierId 可空：与收款单 customerId 可空同口径。
 */
export declare const PaymentVoucherSchema: z.ZodObject<{
    id: z.ZodString;
    tenantId: z.ZodString;
    paymentNo: z.ZodString;
    /** 关联供应商：可选可空 */
    supplierId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    /** 关联采购订单：预付不挂采购单时为 null */
    purchaseOrderId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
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
    method: z.ZodEnum<["bank", "cash"]>;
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
}, "strip", z.ZodTypeAny, {
    status: "draft" | "confirmed" | "voided";
    amount: {
        amount: number;
        currency: string;
    };
    id: string;
    tenantId: string;
    createdAt: string;
    method: "bank" | "cash";
    confirmedAt: string | null;
    paymentNo: string;
    supplierId?: string | null | undefined;
    purchaseOrderId?: string | null | undefined;
    remark?: string | undefined;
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
    method: "bank" | "cash";
    confirmedAt: string | null;
    paymentNo: string;
    supplierId?: string | null | undefined;
    purchaseOrderId?: string | null | undefined;
    remark?: string | undefined;
    allocatedAmount?: {
        amount: number;
        currency: string;
    } | undefined;
    unallocatedAmount?: {
        amount: number;
        currency: string;
    } | undefined;
}>;
export type PaymentVoucher = z.infer<typeof PaymentVoucherSchema>;
/**
 * 建付款单：金额必须大于 0（写法照抄 invoice.ts 的 Money 输入习惯）。
 * 校验规则（服务端执行，建单时校验）：
 * - 无 purchaseOrderId 时 supplierId 必填（预付必须挂供应商）；
 * - 有 purchaseOrderId 时 supplierId 为空则取采购单的供应商。
 */
export declare const CreatePaymentVoucherRequestSchema: z.ZodEffects<z.ZodObject<{
    supplierId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    purchaseOrderId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    /** 付款金额（分）：必须大于 0 */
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
    method: z.ZodEnum<["bank", "cash"]>;
    remark: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    amount: {
        amount: number;
        currency: string;
    };
    method: "bank" | "cash";
    supplierId?: string | null | undefined;
    purchaseOrderId?: string | null | undefined;
    remark?: string | undefined;
}, {
    amount: {
        amount: number;
        currency: string;
    };
    method: "bank" | "cash";
    supplierId?: string | null | undefined;
    purchaseOrderId?: string | null | undefined;
    remark?: string | undefined;
}>, {
    amount: {
        amount: number;
        currency: string;
    };
    method: "bank" | "cash";
    supplierId?: string | null | undefined;
    purchaseOrderId?: string | null | undefined;
    remark?: string | undefined;
}, {
    amount: {
        amount: number;
        currency: string;
    };
    method: "bank" | "cash";
    supplierId?: string | null | undefined;
    purchaseOrderId?: string | null | undefined;
    remark?: string | undefined;
}>;
export type CreatePaymentVoucherRequest = z.infer<typeof CreatePaymentVoucherRequestSchema>;
/** 核销输入（嵌套在 PATCH body 里）：关联采购订单 + 本次核销金额，金额必须大于 0 */
export declare const PaymentAllocationInputSchema: z.ZodObject<{
    purchaseOrderId: z.ZodString;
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
    purchaseOrderId: string;
}, {
    amount: {
        amount: number;
        currency: string;
    };
    purchaseOrderId: string;
}>;
export type PaymentAllocationInput = z.infer<typeof PaymentAllocationInputSchema>;
/**
 * PATCH /finance/payments/:id 的 body：确认 / 作废 / 核销三个操作共用一个 body（RESTful，
 * 不再为 confirm / void / allocate 各建动作端点与请求 schema），与收款单同款。
 * - 只改状态：{ status: 'confirmed' } 或 { status: 'voided' }；
 * - 做一次核销：{ allocation: { purchaseOrderId, amount } }；
 * - status 与 allocation 同时带时 schema 上允许组合，是否合法由后端状态机校验
 *   （例如核销一般只针对已确认单据，草稿单核销由后端拒绝）。
 * - body 至少含 status 或 allocation 其中之一，空 body 由本 schema 拒绝。
 * 注意：status 只接受 confirmed / voided——草稿是建单时的初始状态，不可由 PATCH 回到草稿。
 */
export declare const UpdatePaymentVoucherRequestSchema: z.ZodEffects<z.ZodObject<{
    status: z.ZodOptional<z.ZodEnum<["confirmed", "voided"]>>;
    allocation: z.ZodOptional<z.ZodObject<{
        purchaseOrderId: z.ZodString;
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
        purchaseOrderId: string;
    }, {
        amount: {
            amount: number;
            currency: string;
        };
        purchaseOrderId: string;
    }>>;
    /** 草稿编辑：改付款金额（分，必须大于 0，与建单同口径）；仅草稿可改由后端校验，见后续逻辑波次 */
    amount: z.ZodOptional<z.ZodEffects<z.ZodObject<{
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
    }>>;
}, "strip", z.ZodTypeAny, {
    status?: "confirmed" | "voided" | undefined;
    amount?: {
        amount: number;
        currency: string;
    } | undefined;
    allocation?: {
        amount: {
            amount: number;
            currency: string;
        };
        purchaseOrderId: string;
    } | undefined;
}, {
    status?: "confirmed" | "voided" | undefined;
    amount?: {
        amount: number;
        currency: string;
    } | undefined;
    allocation?: {
        amount: {
            amount: number;
            currency: string;
        };
        purchaseOrderId: string;
    } | undefined;
}>, {
    status?: "confirmed" | "voided" | undefined;
    amount?: {
        amount: number;
        currency: string;
    } | undefined;
    allocation?: {
        amount: {
            amount: number;
            currency: string;
        };
        purchaseOrderId: string;
    } | undefined;
}, {
    status?: "confirmed" | "voided" | undefined;
    amount?: {
        amount: number;
        currency: string;
    } | undefined;
    allocation?: {
        amount: {
            amount: number;
            currency: string;
        };
        purchaseOrderId: string;
    } | undefined;
}>;
export type UpdatePaymentVoucherRequest = z.infer<typeof UpdatePaymentVoucherRequestSchema>;
export declare const PaymentVoucherPageSchema: z.ZodObject<{
    items: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        tenantId: z.ZodString;
        paymentNo: z.ZodString;
        /** 关联供应商：可选可空 */
        supplierId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        /** 关联采购订单：预付不挂采购单时为 null */
        purchaseOrderId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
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
        method: z.ZodEnum<["bank", "cash"]>;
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
    }, "strip", z.ZodTypeAny, {
        status: "draft" | "confirmed" | "voided";
        amount: {
            amount: number;
            currency: string;
        };
        id: string;
        tenantId: string;
        createdAt: string;
        method: "bank" | "cash";
        confirmedAt: string | null;
        paymentNo: string;
        supplierId?: string | null | undefined;
        purchaseOrderId?: string | null | undefined;
        remark?: string | undefined;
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
        method: "bank" | "cash";
        confirmedAt: string | null;
        paymentNo: string;
        supplierId?: string | null | undefined;
        purchaseOrderId?: string | null | undefined;
        remark?: string | undefined;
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
        method: "bank" | "cash";
        confirmedAt: string | null;
        paymentNo: string;
        supplierId?: string | null | undefined;
        purchaseOrderId?: string | null | undefined;
        remark?: string | undefined;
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
        method: "bank" | "cash";
        confirmedAt: string | null;
        paymentNo: string;
        supplierId?: string | null | undefined;
        purchaseOrderId?: string | null | undefined;
        remark?: string | undefined;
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
export type PaymentVoucherPage = z.infer<typeof PaymentVoucherPageSchema>;
