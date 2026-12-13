import { z } from 'zod';
/**
 * 总账凭证（会计凭证）契约：科目表为只读常量（唯一真源，不落库、不提供增删改），
 * 业务单据确认 / 履约 / 入库等事件由 api 在同一事务内自动生成已记账凭证，
 * 手工凭证走 draft -> approved -> posted（或 draft / approved -> voided）。
 * 金额一律最小货币单位（分）整数，借贷分列、恰一侧大于 0。
 */
/** 科目类别：资产 / 负债 / 所有者权益 / 收入 / 费用 */
export declare const AccountCategorySchema: z.ZodEnum<["asset", "liability", "equity", "revenue", "expense"]>;
export type AccountCategory = z.infer<typeof AccountCategorySchema>;
/** 科目余额方向：借方 / 贷方（余额表期末余额正常落该方向一侧） */
export declare const AccountDirectionSchema: z.ZodEnum<["debit", "credit"]>;
export type AccountDirection = z.infer<typeof AccountDirectionSchema>;
export declare const AccountSchema: z.ZodObject<{
    code: z.ZodString;
    name: z.ZodString;
    category: z.ZodEnum<["asset", "liability", "equity", "revenue", "expense"]>;
    direction: z.ZodEnum<["debit", "credit"]>;
}, "strip", z.ZodTypeAny, {
    code: string;
    name: string;
    category: "asset" | "liability" | "equity" | "revenue" | "expense";
    direction: "debit" | "credit";
}, {
    code: string;
    name: string;
    category: "asset" | "liability" | "equity" | "revenue" | "expense";
    direction: "debit" | "credit";
}>;
export type Account = z.infer<typeof AccountSchema>;
/**
 * 只读科目表（唯一真源）：演示规模只设业务实际用到的 12 个科目。
 * 2221 应交税费 / 4001 实收资本 / 6602 管理费用当前无自动分录，
 * 留给手工凭证（如计提税费、股东投入、费用报销）使用。
 * 发票开具 / 作废不生成凭证：无税额拆分、收入已在销售履约时确认。
 */
export declare const ACCOUNT_CATALOG: readonly Account[];
/** 凭证状态：草稿 -> 已审核 -> 已记账；草稿 / 已审核可作废；已记账只能红冲、不可作废 */
export declare const VoucherStatusSchema: z.ZodEnum<["draft", "approved", "posted", "voided"]>;
export type VoucherStatus = z.infer<typeof VoucherStatusSchema>;
/** 显式状态机：posted / voided 为终态（红冲是另建反向凭证，不改原凭证状态） */
export declare const VOUCHER_TRANSITIONS: Record<VoucherStatus, readonly VoucherStatus[]>;
/**
 * 凭证来源：自动凭证按业务单据类型记，手工凭证 manual，
 * 红冲凭证 reversal（sourceId 指向被红冲的原凭证）。
 */
export declare const VoucherSourceTypeSchema: z.ZodEnum<["sales_order", "receipt_voucher", "purchase_receipt", "payment_voucher", "rma_refund", "customer_topup", "manual", "reversal"]>;
export type VoucherSourceType = z.infer<typeof VoucherSourceTypeSchema>;
/** 分录行：accountName 为生成时科目名快照；借贷恰一侧大于 0、另一侧为 0 */
export declare const VoucherLineSchema: z.ZodObject<{
    id: z.ZodString;
    accountCode: z.ZodString;
    accountName: z.ZodString;
    debit: z.ZodObject<{
        amount: z.ZodNumber;
        currency: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        amount: number;
        currency: string;
    }, {
        amount: number;
        currency: string;
    }>;
    credit: z.ZodObject<{
        amount: z.ZodNumber;
        currency: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        amount: number;
        currency: string;
    }, {
        amount: number;
        currency: string;
    }>;
    summary: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    id: string;
    debit: {
        amount: number;
        currency: string;
    };
    credit: {
        amount: number;
        currency: string;
    };
    accountCode: string;
    accountName: string;
    summary?: string | undefined;
}, {
    id: string;
    debit: {
        amount: number;
        currency: string;
    };
    credit: {
        amount: number;
        currency: string;
    };
    accountCode: string;
    accountName: string;
    summary?: string | undefined;
}>;
export type VoucherLine = z.infer<typeof VoucherLineSchema>;
/**
 * 会计凭证：totalDebit / totalCredit 为分录行派生合计，恒相等（借贷平衡）。
 * sourceId / sourceNo / sourceEvent 三者组成自动凭证的幂等键
 * （如 receipt_voucher + 收款单 id + 'confirm' / 'allocate:{核销记录id}'）；
 * 手工凭证三者均为 null，红冲凭证 sourceEvent 为 null。
 * reversalOfId 指向被红冲的原凭证，reversedById 指向红冲本凭证的反向凭证。
 */
export declare const AccountingVoucherSchema: z.ZodObject<{
    id: z.ZodString;
    tenantId: z.ZodString;
    voucherNo: z.ZodString;
    /** 凭证日期 YYYY-MM-DD（租户时区 Asia/Shanghai 自然日） */
    voucherDate: z.ZodString;
    summary: z.ZodString;
    sourceType: z.ZodEnum<["sales_order", "receipt_voucher", "purchase_receipt", "payment_voucher", "rma_refund", "customer_topup", "manual", "reversal"]>;
    sourceId: z.ZodNullable<z.ZodString>;
    sourceNo: z.ZodNullable<z.ZodString>;
    sourceEvent: z.ZodNullable<z.ZodString>;
    status: z.ZodEnum<["draft", "approved", "posted", "voided"]>;
    lines: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        accountCode: z.ZodString;
        accountName: z.ZodString;
        debit: z.ZodObject<{
            amount: z.ZodNumber;
            currency: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            amount: number;
            currency: string;
        }, {
            amount: number;
            currency: string;
        }>;
        credit: z.ZodObject<{
            amount: z.ZodNumber;
            currency: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            amount: number;
            currency: string;
        }, {
            amount: number;
            currency: string;
        }>;
        summary: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        id: string;
        debit: {
            amount: number;
            currency: string;
        };
        credit: {
            amount: number;
            currency: string;
        };
        accountCode: string;
        accountName: string;
        summary?: string | undefined;
    }, {
        id: string;
        debit: {
            amount: number;
            currency: string;
        };
        credit: {
            amount: number;
            currency: string;
        };
        accountCode: string;
        accountName: string;
        summary?: string | undefined;
    }>, "many">;
    totalDebit: z.ZodObject<{
        amount: z.ZodNumber;
        currency: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        amount: number;
        currency: string;
    }, {
        amount: number;
        currency: string;
    }>;
    totalCredit: z.ZodObject<{
        amount: z.ZodNumber;
        currency: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        amount: number;
        currency: string;
    }, {
        amount: number;
        currency: string;
    }>;
    /** 制单人：自动凭证为 'system'，手工凭证为登录账号名 */
    maker: z.ZodString;
    approver: z.ZodNullable<z.ZodString>;
    poster: z.ZodNullable<z.ZodString>;
    reversalOfId: z.ZodNullable<z.ZodString>;
    reversedById: z.ZodNullable<z.ZodString>;
    createdAt: z.ZodString;
    updatedAt: z.ZodString;
}, "strip", z.ZodTypeAny, {
    status: "draft" | "approved" | "voided" | "posted";
    id: string;
    tenantId: string;
    createdAt: string;
    updatedAt: string;
    lines: {
        id: string;
        debit: {
            amount: number;
            currency: string;
        };
        credit: {
            amount: number;
            currency: string;
        };
        accountCode: string;
        accountName: string;
        summary?: string | undefined;
    }[];
    summary: string;
    voucherNo: string;
    voucherDate: string;
    sourceType: "sales_order" | "payment_voucher" | "receipt_voucher" | "purchase_receipt" | "rma_refund" | "customer_topup" | "manual" | "reversal";
    sourceId: string | null;
    sourceNo: string | null;
    sourceEvent: string | null;
    totalDebit: {
        amount: number;
        currency: string;
    };
    totalCredit: {
        amount: number;
        currency: string;
    };
    maker: string;
    approver: string | null;
    poster: string | null;
    reversalOfId: string | null;
    reversedById: string | null;
}, {
    status: "draft" | "approved" | "voided" | "posted";
    id: string;
    tenantId: string;
    createdAt: string;
    updatedAt: string;
    lines: {
        id: string;
        debit: {
            amount: number;
            currency: string;
        };
        credit: {
            amount: number;
            currency: string;
        };
        accountCode: string;
        accountName: string;
        summary?: string | undefined;
    }[];
    summary: string;
    voucherNo: string;
    voucherDate: string;
    sourceType: "sales_order" | "payment_voucher" | "receipt_voucher" | "purchase_receipt" | "rma_refund" | "customer_topup" | "manual" | "reversal";
    sourceId: string | null;
    sourceNo: string | null;
    sourceEvent: string | null;
    totalDebit: {
        amount: number;
        currency: string;
    };
    totalCredit: {
        amount: number;
        currency: string;
    };
    maker: string;
    approver: string | null;
    poster: string | null;
    reversalOfId: string | null;
    reversedById: string | null;
}>;
export type AccountingVoucher = z.infer<typeof AccountingVoucherSchema>;
export declare const AccountingVoucherPageSchema: z.ZodObject<{
    items: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        tenantId: z.ZodString;
        voucherNo: z.ZodString;
        /** 凭证日期 YYYY-MM-DD（租户时区 Asia/Shanghai 自然日） */
        voucherDate: z.ZodString;
        summary: z.ZodString;
        sourceType: z.ZodEnum<["sales_order", "receipt_voucher", "purchase_receipt", "payment_voucher", "rma_refund", "customer_topup", "manual", "reversal"]>;
        sourceId: z.ZodNullable<z.ZodString>;
        sourceNo: z.ZodNullable<z.ZodString>;
        sourceEvent: z.ZodNullable<z.ZodString>;
        status: z.ZodEnum<["draft", "approved", "posted", "voided"]>;
        lines: z.ZodArray<z.ZodObject<{
            id: z.ZodString;
            accountCode: z.ZodString;
            accountName: z.ZodString;
            debit: z.ZodObject<{
                amount: z.ZodNumber;
                currency: z.ZodString;
            }, "strip", z.ZodTypeAny, {
                amount: number;
                currency: string;
            }, {
                amount: number;
                currency: string;
            }>;
            credit: z.ZodObject<{
                amount: z.ZodNumber;
                currency: z.ZodString;
            }, "strip", z.ZodTypeAny, {
                amount: number;
                currency: string;
            }, {
                amount: number;
                currency: string;
            }>;
            summary: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            id: string;
            debit: {
                amount: number;
                currency: string;
            };
            credit: {
                amount: number;
                currency: string;
            };
            accountCode: string;
            accountName: string;
            summary?: string | undefined;
        }, {
            id: string;
            debit: {
                amount: number;
                currency: string;
            };
            credit: {
                amount: number;
                currency: string;
            };
            accountCode: string;
            accountName: string;
            summary?: string | undefined;
        }>, "many">;
        totalDebit: z.ZodObject<{
            amount: z.ZodNumber;
            currency: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            amount: number;
            currency: string;
        }, {
            amount: number;
            currency: string;
        }>;
        totalCredit: z.ZodObject<{
            amount: z.ZodNumber;
            currency: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            amount: number;
            currency: string;
        }, {
            amount: number;
            currency: string;
        }>;
        /** 制单人：自动凭证为 'system'，手工凭证为登录账号名 */
        maker: z.ZodString;
        approver: z.ZodNullable<z.ZodString>;
        poster: z.ZodNullable<z.ZodString>;
        reversalOfId: z.ZodNullable<z.ZodString>;
        reversedById: z.ZodNullable<z.ZodString>;
        createdAt: z.ZodString;
        updatedAt: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        status: "draft" | "approved" | "voided" | "posted";
        id: string;
        tenantId: string;
        createdAt: string;
        updatedAt: string;
        lines: {
            id: string;
            debit: {
                amount: number;
                currency: string;
            };
            credit: {
                amount: number;
                currency: string;
            };
            accountCode: string;
            accountName: string;
            summary?: string | undefined;
        }[];
        summary: string;
        voucherNo: string;
        voucherDate: string;
        sourceType: "sales_order" | "payment_voucher" | "receipt_voucher" | "purchase_receipt" | "rma_refund" | "customer_topup" | "manual" | "reversal";
        sourceId: string | null;
        sourceNo: string | null;
        sourceEvent: string | null;
        totalDebit: {
            amount: number;
            currency: string;
        };
        totalCredit: {
            amount: number;
            currency: string;
        };
        maker: string;
        approver: string | null;
        poster: string | null;
        reversalOfId: string | null;
        reversedById: string | null;
    }, {
        status: "draft" | "approved" | "voided" | "posted";
        id: string;
        tenantId: string;
        createdAt: string;
        updatedAt: string;
        lines: {
            id: string;
            debit: {
                amount: number;
                currency: string;
            };
            credit: {
                amount: number;
                currency: string;
            };
            accountCode: string;
            accountName: string;
            summary?: string | undefined;
        }[];
        summary: string;
        voucherNo: string;
        voucherDate: string;
        sourceType: "sales_order" | "payment_voucher" | "receipt_voucher" | "purchase_receipt" | "rma_refund" | "customer_topup" | "manual" | "reversal";
        sourceId: string | null;
        sourceNo: string | null;
        sourceEvent: string | null;
        totalDebit: {
            amount: number;
            currency: string;
        };
        totalCredit: {
            amount: number;
            currency: string;
        };
        maker: string;
        approver: string | null;
        poster: string | null;
        reversalOfId: string | null;
        reversedById: string | null;
    }>, "many">;
    total: z.ZodNumber;
    page: z.ZodNumber;
    pageSize: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    page: number;
    pageSize: number;
    items: {
        status: "draft" | "approved" | "voided" | "posted";
        id: string;
        tenantId: string;
        createdAt: string;
        updatedAt: string;
        lines: {
            id: string;
            debit: {
                amount: number;
                currency: string;
            };
            credit: {
                amount: number;
                currency: string;
            };
            accountCode: string;
            accountName: string;
            summary?: string | undefined;
        }[];
        summary: string;
        voucherNo: string;
        voucherDate: string;
        sourceType: "sales_order" | "payment_voucher" | "receipt_voucher" | "purchase_receipt" | "rma_refund" | "customer_topup" | "manual" | "reversal";
        sourceId: string | null;
        sourceNo: string | null;
        sourceEvent: string | null;
        totalDebit: {
            amount: number;
            currency: string;
        };
        totalCredit: {
            amount: number;
            currency: string;
        };
        maker: string;
        approver: string | null;
        poster: string | null;
        reversalOfId: string | null;
        reversedById: string | null;
    }[];
    total: number;
}, {
    page: number;
    pageSize: number;
    items: {
        status: "draft" | "approved" | "voided" | "posted";
        id: string;
        tenantId: string;
        createdAt: string;
        updatedAt: string;
        lines: {
            id: string;
            debit: {
                amount: number;
                currency: string;
            };
            credit: {
                amount: number;
                currency: string;
            };
            accountCode: string;
            accountName: string;
            summary?: string | undefined;
        }[];
        summary: string;
        voucherNo: string;
        voucherDate: string;
        sourceType: "sales_order" | "payment_voucher" | "receipt_voucher" | "purchase_receipt" | "rma_refund" | "customer_topup" | "manual" | "reversal";
        sourceId: string | null;
        sourceNo: string | null;
        sourceEvent: string | null;
        totalDebit: {
            amount: number;
            currency: string;
        };
        totalCredit: {
            amount: number;
            currency: string;
        };
        maker: string;
        approver: string | null;
        poster: string | null;
        reversalOfId: string | null;
        reversedById: string | null;
    }[];
    total: number;
}>;
export type AccountingVoucherPage = z.infer<typeof AccountingVoucherPageSchema>;
/**
 * 手工凭证建单（POST /finance/vouchers）：生成草稿，科目须在科目表内（服务端校验）。
 * 每行借贷恰一侧大于 0；借贷合计相等且大于 0；至少两行。
 * voucherDate 缺省为租户时区今天（服务端填充）。
 */
export declare const CreateVoucherRequestSchema: z.ZodEffects<z.ZodObject<{
    voucherDate: z.ZodOptional<z.ZodString>;
    summary: z.ZodString;
    lines: z.ZodArray<z.ZodObject<{
        accountCode: z.ZodString;
        debit: z.ZodObject<{
            amount: z.ZodNumber;
            currency: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            amount: number;
            currency: string;
        }, {
            amount: number;
            currency: string;
        }>;
        credit: z.ZodObject<{
            amount: z.ZodNumber;
            currency: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            amount: number;
            currency: string;
        }, {
            amount: number;
            currency: string;
        }>;
        summary: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        debit: {
            amount: number;
            currency: string;
        };
        credit: {
            amount: number;
            currency: string;
        };
        accountCode: string;
        summary?: string | undefined;
    }, {
        debit: {
            amount: number;
            currency: string;
        };
        credit: {
            amount: number;
            currency: string;
        };
        accountCode: string;
        summary?: string | undefined;
    }>, "many">;
}, "strip", z.ZodTypeAny, {
    lines: {
        debit: {
            amount: number;
            currency: string;
        };
        credit: {
            amount: number;
            currency: string;
        };
        accountCode: string;
        summary?: string | undefined;
    }[];
    summary: string;
    voucherDate?: string | undefined;
}, {
    lines: {
        debit: {
            amount: number;
            currency: string;
        };
        credit: {
            amount: number;
            currency: string;
        };
        accountCode: string;
        summary?: string | undefined;
    }[];
    summary: string;
    voucherDate?: string | undefined;
}>, {
    lines: {
        debit: {
            amount: number;
            currency: string;
        };
        credit: {
            amount: number;
            currency: string;
        };
        accountCode: string;
        summary?: string | undefined;
    }[];
    summary: string;
    voucherDate?: string | undefined;
}, {
    lines: {
        debit: {
            amount: number;
            currency: string;
        };
        credit: {
            amount: number;
            currency: string;
        };
        accountCode: string;
        summary?: string | undefined;
    }[];
    summary: string;
    voucherDate?: string | undefined;
}>;
export type CreateVoucherRequest = z.infer<typeof CreateVoucherRequestSchema>;
/**
 * PATCH /finance/vouchers/:id 的 body：审核 / 记账 / 作废共用一个 PATCH（RESTful）。
 * status 不接受 draft——草稿是建单初始状态，不可回退。
 */
export declare const UpdateVoucherRequestSchema: z.ZodObject<{
    status: z.ZodEnum<["approved", "posted", "voided"]>;
}, "strip", z.ZodTypeAny, {
    status: "approved" | "voided" | "posted";
}, {
    status: "approved" | "voided" | "posted";
}>;
export type UpdateVoucherRequest = z.infer<typeof UpdateVoucherRequestSchema>;
/** 红冲（POST /finance/vouchers/:id/reversals）：摘要缺省为「红冲 {原凭证号} {原摘要}」 */
export declare const CreateVoucherReversalRequestSchema: z.ZodObject<{
    summary: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    summary?: string | undefined;
}, {
    summary?: string | undefined;
}>;
export type CreateVoucherReversalRequest = z.infer<typeof CreateVoucherReversalRequestSchema>;
/** 凭证列表查询：分页 + search（凭证号 / 摘要 / 来源单号子串）+ 状态 / 来源类型过滤 */
export declare const VoucherListQuerySchema: z.ZodObject<{
    page: z.ZodDefault<z.ZodNumber>;
    pageSize: z.ZodDefault<z.ZodNumber>;
    search: z.ZodOptional<z.ZodString>;
} & {
    status: z.ZodOptional<z.ZodEnum<["draft", "approved", "posted", "voided"]>>;
    sourceType: z.ZodOptional<z.ZodEnum<["sales_order", "receipt_voucher", "purchase_receipt", "payment_voucher", "rma_refund", "customer_topup", "manual", "reversal"]>>;
}, "strip", z.ZodTypeAny, {
    page: number;
    pageSize: number;
    status?: "draft" | "approved" | "voided" | "posted" | undefined;
    search?: string | undefined;
    sourceType?: "sales_order" | "payment_voucher" | "receipt_voucher" | "purchase_receipt" | "rma_refund" | "customer_topup" | "manual" | "reversal" | undefined;
}, {
    status?: "draft" | "approved" | "voided" | "posted" | undefined;
    page?: number | undefined;
    pageSize?: number | undefined;
    search?: string | undefined;
    sourceType?: "sales_order" | "payment_voucher" | "receipt_voucher" | "purchase_receipt" | "rma_refund" | "customer_topup" | "manual" | "reversal" | undefined;
}>;
export type VoucherListQuery = z.infer<typeof VoucherListQuerySchema>;
/**
 * 科目余额表行：只计已记账（posted）凭证。
 * opening* 为期初余额（净额落借 / 贷一侧，另一侧 0）；
 * period* 为本期借 / 贷发生额（毛额）；closing* 为期末余额（净额落一侧）。
 */
export declare const AccountBalanceRowSchema: z.ZodObject<{
    accountCode: z.ZodString;
    accountName: z.ZodString;
    category: z.ZodEnum<["asset", "liability", "equity", "revenue", "expense"]>;
    direction: z.ZodEnum<["debit", "credit"]>;
    openingDebit: z.ZodObject<{
        amount: z.ZodNumber;
        currency: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        amount: number;
        currency: string;
    }, {
        amount: number;
        currency: string;
    }>;
    openingCredit: z.ZodObject<{
        amount: z.ZodNumber;
        currency: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        amount: number;
        currency: string;
    }, {
        amount: number;
        currency: string;
    }>;
    periodDebit: z.ZodObject<{
        amount: z.ZodNumber;
        currency: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        amount: number;
        currency: string;
    }, {
        amount: number;
        currency: string;
    }>;
    periodCredit: z.ZodObject<{
        amount: z.ZodNumber;
        currency: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        amount: number;
        currency: string;
    }, {
        amount: number;
        currency: string;
    }>;
    closingDebit: z.ZodObject<{
        amount: z.ZodNumber;
        currency: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        amount: number;
        currency: string;
    }, {
        amount: number;
        currency: string;
    }>;
    closingCredit: z.ZodObject<{
        amount: z.ZodNumber;
        currency: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        amount: number;
        currency: string;
    }, {
        amount: number;
        currency: string;
    }>;
}, "strip", z.ZodTypeAny, {
    category: "asset" | "liability" | "equity" | "revenue" | "expense";
    direction: "debit" | "credit";
    accountCode: string;
    accountName: string;
    openingDebit: {
        amount: number;
        currency: string;
    };
    openingCredit: {
        amount: number;
        currency: string;
    };
    periodDebit: {
        amount: number;
        currency: string;
    };
    periodCredit: {
        amount: number;
        currency: string;
    };
    closingDebit: {
        amount: number;
        currency: string;
    };
    closingCredit: {
        amount: number;
        currency: string;
    };
}, {
    category: "asset" | "liability" | "equity" | "revenue" | "expense";
    direction: "debit" | "credit";
    accountCode: string;
    accountName: string;
    openingDebit: {
        amount: number;
        currency: string;
    };
    openingCredit: {
        amount: number;
        currency: string;
    };
    periodDebit: {
        amount: number;
        currency: string;
    };
    periodCredit: {
        amount: number;
        currency: string;
    };
    closingDebit: {
        amount: number;
        currency: string;
    };
    closingCredit: {
        amount: number;
        currency: string;
    };
}>;
export type AccountBalanceRow = z.infer<typeof AccountBalanceRowSchema>;
/**
 * 科目余额表（GET /finance/account-balances?period=）：
 * period 为 'all'（全部，期初 0）或 'YYYY-MM'（期初 = 该月前累计、本期 = 该月内）；
 * balanced = 本期借方发生合计与贷方发生合计相等（试算平衡）。
 */
export declare const AccountBalanceReportSchema: z.ZodObject<{
    period: z.ZodString;
    rows: z.ZodArray<z.ZodObject<{
        accountCode: z.ZodString;
        accountName: z.ZodString;
        category: z.ZodEnum<["asset", "liability", "equity", "revenue", "expense"]>;
        direction: z.ZodEnum<["debit", "credit"]>;
        openingDebit: z.ZodObject<{
            amount: z.ZodNumber;
            currency: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            amount: number;
            currency: string;
        }, {
            amount: number;
            currency: string;
        }>;
        openingCredit: z.ZodObject<{
            amount: z.ZodNumber;
            currency: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            amount: number;
            currency: string;
        }, {
            amount: number;
            currency: string;
        }>;
        periodDebit: z.ZodObject<{
            amount: z.ZodNumber;
            currency: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            amount: number;
            currency: string;
        }, {
            amount: number;
            currency: string;
        }>;
        periodCredit: z.ZodObject<{
            amount: z.ZodNumber;
            currency: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            amount: number;
            currency: string;
        }, {
            amount: number;
            currency: string;
        }>;
        closingDebit: z.ZodObject<{
            amount: z.ZodNumber;
            currency: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            amount: number;
            currency: string;
        }, {
            amount: number;
            currency: string;
        }>;
        closingCredit: z.ZodObject<{
            amount: z.ZodNumber;
            currency: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            amount: number;
            currency: string;
        }, {
            amount: number;
            currency: string;
        }>;
    }, "strip", z.ZodTypeAny, {
        category: "asset" | "liability" | "equity" | "revenue" | "expense";
        direction: "debit" | "credit";
        accountCode: string;
        accountName: string;
        openingDebit: {
            amount: number;
            currency: string;
        };
        openingCredit: {
            amount: number;
            currency: string;
        };
        periodDebit: {
            amount: number;
            currency: string;
        };
        periodCredit: {
            amount: number;
            currency: string;
        };
        closingDebit: {
            amount: number;
            currency: string;
        };
        closingCredit: {
            amount: number;
            currency: string;
        };
    }, {
        category: "asset" | "liability" | "equity" | "revenue" | "expense";
        direction: "debit" | "credit";
        accountCode: string;
        accountName: string;
        openingDebit: {
            amount: number;
            currency: string;
        };
        openingCredit: {
            amount: number;
            currency: string;
        };
        periodDebit: {
            amount: number;
            currency: string;
        };
        periodCredit: {
            amount: number;
            currency: string;
        };
        closingDebit: {
            amount: number;
            currency: string;
        };
        closingCredit: {
            amount: number;
            currency: string;
        };
    }>, "many">;
    totalPeriodDebit: z.ZodObject<{
        amount: z.ZodNumber;
        currency: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        amount: number;
        currency: string;
    }, {
        amount: number;
        currency: string;
    }>;
    totalPeriodCredit: z.ZodObject<{
        amount: z.ZodNumber;
        currency: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        amount: number;
        currency: string;
    }, {
        amount: number;
        currency: string;
    }>;
    balanced: z.ZodBoolean;
}, "strip", z.ZodTypeAny, {
    rows: {
        category: "asset" | "liability" | "equity" | "revenue" | "expense";
        direction: "debit" | "credit";
        accountCode: string;
        accountName: string;
        openingDebit: {
            amount: number;
            currency: string;
        };
        openingCredit: {
            amount: number;
            currency: string;
        };
        periodDebit: {
            amount: number;
            currency: string;
        };
        periodCredit: {
            amount: number;
            currency: string;
        };
        closingDebit: {
            amount: number;
            currency: string;
        };
        closingCredit: {
            amount: number;
            currency: string;
        };
    }[];
    period: string;
    totalPeriodDebit: {
        amount: number;
        currency: string;
    };
    totalPeriodCredit: {
        amount: number;
        currency: string;
    };
    balanced: boolean;
}, {
    rows: {
        category: "asset" | "liability" | "equity" | "revenue" | "expense";
        direction: "debit" | "credit";
        accountCode: string;
        accountName: string;
        openingDebit: {
            amount: number;
            currency: string;
        };
        openingCredit: {
            amount: number;
            currency: string;
        };
        periodDebit: {
            amount: number;
            currency: string;
        };
        periodCredit: {
            amount: number;
            currency: string;
        };
        closingDebit: {
            amount: number;
            currency: string;
        };
        closingCredit: {
            amount: number;
            currency: string;
        };
    }[];
    period: string;
    totalPeriodDebit: {
        amount: number;
        currency: string;
    };
    totalPeriodCredit: {
        amount: number;
        currency: string;
    };
    balanced: boolean;
}>;
export type AccountBalanceReport = z.infer<typeof AccountBalanceReportSchema>;
/**
 * 科目明细账行（GET /finance/accounts/:code/ledger）：
 * 按凭证日期、创建时间升序逐笔滚动余额；balance* 为本笔后余额（净额落一侧）。
 * 只列本期分录，期初余额已含在首行滚动起点里（行外不单独返回）。
 */
export declare const AccountLedgerRowSchema: z.ZodObject<{
    voucherId: z.ZodString;
    voucherNo: z.ZodString;
    voucherDate: z.ZodString;
    summary: z.ZodString;
    sourceType: z.ZodEnum<["sales_order", "receipt_voucher", "purchase_receipt", "payment_voucher", "rma_refund", "customer_topup", "manual", "reversal"]>;
    sourceNo: z.ZodNullable<z.ZodString>;
    debit: z.ZodObject<{
        amount: z.ZodNumber;
        currency: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        amount: number;
        currency: string;
    }, {
        amount: number;
        currency: string;
    }>;
    credit: z.ZodObject<{
        amount: z.ZodNumber;
        currency: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        amount: number;
        currency: string;
    }, {
        amount: number;
        currency: string;
    }>;
    balanceDebit: z.ZodObject<{
        amount: z.ZodNumber;
        currency: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        amount: number;
        currency: string;
    }, {
        amount: number;
        currency: string;
    }>;
    balanceCredit: z.ZodObject<{
        amount: z.ZodNumber;
        currency: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        amount: number;
        currency: string;
    }, {
        amount: number;
        currency: string;
    }>;
}, "strip", z.ZodTypeAny, {
    debit: {
        amount: number;
        currency: string;
    };
    credit: {
        amount: number;
        currency: string;
    };
    summary: string;
    voucherNo: string;
    voucherDate: string;
    sourceType: "sales_order" | "payment_voucher" | "receipt_voucher" | "purchase_receipt" | "rma_refund" | "customer_topup" | "manual" | "reversal";
    sourceNo: string | null;
    voucherId: string;
    balanceDebit: {
        amount: number;
        currency: string;
    };
    balanceCredit: {
        amount: number;
        currency: string;
    };
}, {
    debit: {
        amount: number;
        currency: string;
    };
    credit: {
        amount: number;
        currency: string;
    };
    summary: string;
    voucherNo: string;
    voucherDate: string;
    sourceType: "sales_order" | "payment_voucher" | "receipt_voucher" | "purchase_receipt" | "rma_refund" | "customer_topup" | "manual" | "reversal";
    sourceNo: string | null;
    voucherId: string;
    balanceDebit: {
        amount: number;
        currency: string;
    };
    balanceCredit: {
        amount: number;
        currency: string;
    };
}>;
export type AccountLedgerRow = z.infer<typeof AccountLedgerRowSchema>;
export declare const AccountLedgerPageSchema: z.ZodObject<{
    items: z.ZodArray<z.ZodObject<{
        voucherId: z.ZodString;
        voucherNo: z.ZodString;
        voucherDate: z.ZodString;
        summary: z.ZodString;
        sourceType: z.ZodEnum<["sales_order", "receipt_voucher", "purchase_receipt", "payment_voucher", "rma_refund", "customer_topup", "manual", "reversal"]>;
        sourceNo: z.ZodNullable<z.ZodString>;
        debit: z.ZodObject<{
            amount: z.ZodNumber;
            currency: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            amount: number;
            currency: string;
        }, {
            amount: number;
            currency: string;
        }>;
        credit: z.ZodObject<{
            amount: z.ZodNumber;
            currency: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            amount: number;
            currency: string;
        }, {
            amount: number;
            currency: string;
        }>;
        balanceDebit: z.ZodObject<{
            amount: z.ZodNumber;
            currency: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            amount: number;
            currency: string;
        }, {
            amount: number;
            currency: string;
        }>;
        balanceCredit: z.ZodObject<{
            amount: z.ZodNumber;
            currency: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            amount: number;
            currency: string;
        }, {
            amount: number;
            currency: string;
        }>;
    }, "strip", z.ZodTypeAny, {
        debit: {
            amount: number;
            currency: string;
        };
        credit: {
            amount: number;
            currency: string;
        };
        summary: string;
        voucherNo: string;
        voucherDate: string;
        sourceType: "sales_order" | "payment_voucher" | "receipt_voucher" | "purchase_receipt" | "rma_refund" | "customer_topup" | "manual" | "reversal";
        sourceNo: string | null;
        voucherId: string;
        balanceDebit: {
            amount: number;
            currency: string;
        };
        balanceCredit: {
            amount: number;
            currency: string;
        };
    }, {
        debit: {
            amount: number;
            currency: string;
        };
        credit: {
            amount: number;
            currency: string;
        };
        summary: string;
        voucherNo: string;
        voucherDate: string;
        sourceType: "sales_order" | "payment_voucher" | "receipt_voucher" | "purchase_receipt" | "rma_refund" | "customer_topup" | "manual" | "reversal";
        sourceNo: string | null;
        voucherId: string;
        balanceDebit: {
            amount: number;
            currency: string;
        };
        balanceCredit: {
            amount: number;
            currency: string;
        };
    }>, "many">;
    total: z.ZodNumber;
    page: z.ZodNumber;
    pageSize: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    page: number;
    pageSize: number;
    items: {
        debit: {
            amount: number;
            currency: string;
        };
        credit: {
            amount: number;
            currency: string;
        };
        summary: string;
        voucherNo: string;
        voucherDate: string;
        sourceType: "sales_order" | "payment_voucher" | "receipt_voucher" | "purchase_receipt" | "rma_refund" | "customer_topup" | "manual" | "reversal";
        sourceNo: string | null;
        voucherId: string;
        balanceDebit: {
            amount: number;
            currency: string;
        };
        balanceCredit: {
            amount: number;
            currency: string;
        };
    }[];
    total: number;
}, {
    page: number;
    pageSize: number;
    items: {
        debit: {
            amount: number;
            currency: string;
        };
        credit: {
            amount: number;
            currency: string;
        };
        summary: string;
        voucherNo: string;
        voucherDate: string;
        sourceType: "sales_order" | "payment_voucher" | "receipt_voucher" | "purchase_receipt" | "rma_refund" | "customer_topup" | "manual" | "reversal";
        sourceNo: string | null;
        voucherId: string;
        balanceDebit: {
            amount: number;
            currency: string;
        };
        balanceCredit: {
            amount: number;
            currency: string;
        };
    }[];
    total: number;
}>;
export type AccountLedgerPage = z.infer<typeof AccountLedgerPageSchema>;
