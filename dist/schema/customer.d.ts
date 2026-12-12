import { z } from 'zod';
/** 客户等级：普通 / VIP */
export declare const CustomerLevelSchema: z.ZodEnum<["regular", "vip"]>;
export type CustomerLevel = z.infer<typeof CustomerLevelSchema>;
/**
 * 客户档案：totalSpent 为服务端计算的只读字段（全部非 cancelled 订单金额之和）；
 * balance 为预存款余额（充值/余额支付改动，不走 PATCH）；
 * creditLimit 为信用额度：null = 不限额（建单不校验），0 = 零额度冻结（任何金额 >0 的新单都被拦）。
 * 已用额度口径见 CustomerCreditSummarySchema 注释。
 */
export declare const CustomerSchema: z.ZodObject<{
    id: z.ZodString;
    tenantId: z.ZodString;
    code: z.ZodString;
    name: z.ZodString;
    phone: z.ZodNullable<z.ZodString>;
    level: z.ZodEnum<["regular", "vip"]>;
    enabled: z.ZodBoolean;
    totalSpent: z.ZodObject<{
        amount: z.ZodNumber;
        currency: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        amount: number;
        currency: string;
    }, {
        amount: number;
        currency: string;
    }>;
    balance: z.ZodObject<{
        amount: z.ZodNumber;
        currency: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        amount: number;
        currency: string;
    }, {
        amount: number;
        currency: string;
    }>;
    creditLimit: z.ZodNullable<z.ZodObject<{
        amount: z.ZodNumber;
        currency: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        amount: number;
        currency: string;
    }, {
        amount: number;
        currency: string;
    }>>;
    createdAt: z.ZodString;
}, "strip", z.ZodTypeAny, {
    code: string;
    id: string;
    tenantId: string;
    createdAt: string;
    name: string;
    enabled: boolean;
    phone: string | null;
    level: "regular" | "vip";
    totalSpent: {
        amount: number;
        currency: string;
    };
    balance: {
        amount: number;
        currency: string;
    };
    creditLimit: {
        amount: number;
        currency: string;
    } | null;
}, {
    code: string;
    id: string;
    tenantId: string;
    createdAt: string;
    name: string;
    enabled: boolean;
    phone: string | null;
    level: "regular" | "vip";
    totalSpent: {
        amount: number;
        currency: string;
    };
    balance: {
        amount: number;
        currency: string;
    };
    creditLimit: {
        amount: number;
        currency: string;
    } | null;
}>;
export type Customer = z.infer<typeof CustomerSchema>;
/** 等级规则：累计消费达到 minSpent 即升到该等级；取满足条件的最高等级 */
export declare const LevelRuleSchema: z.ZodObject<{
    id: z.ZodString;
    tenantId: z.ZodString;
    level: z.ZodEnum<["regular", "vip"]>;
    minSpent: z.ZodObject<{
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
    id: string;
    tenantId: string;
    level: "regular" | "vip";
    minSpent: {
        amount: number;
        currency: string;
    };
}, {
    id: string;
    tenantId: string;
    level: "regular" | "vip";
    minSpent: {
        amount: number;
        currency: string;
    };
}>;
export type LevelRule = z.infer<typeof LevelRuleSchema>;
/** 改等级门槛：金额为分，必须 ≥0 */
export declare const UpdateLevelRuleRequestSchema: z.ZodObject<{
    minSpent: z.ZodEffects<z.ZodObject<{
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
    minSpent: {
        amount: number;
        currency: string;
    };
}, {
    minSpent: {
        amount: number;
        currency: string;
    };
}>;
export type UpdateLevelRuleRequest = z.infer<typeof UpdateLevelRuleRequestSchema>;
/** 客户跟进记录：nextAt 到期未完成会进待办 */
export declare const CustomerFollowupSchema: z.ZodObject<{
    id: z.ZodString;
    tenantId: z.ZodString;
    customerId: z.ZodString;
    content: z.ZodString;
    nextAt: z.ZodNullable<z.ZodString>;
    done: z.ZodBoolean;
    createdAt: z.ZodString;
}, "strip", z.ZodTypeAny, {
    id: string;
    tenantId: string;
    createdAt: string;
    customerId: string;
    content: string;
    nextAt: string | null;
    done: boolean;
}, {
    id: string;
    tenantId: string;
    createdAt: string;
    customerId: string;
    content: string;
    nextAt: string | null;
    done: boolean;
}>;
export type CustomerFollowup = z.infer<typeof CustomerFollowupSchema>;
/** 跟进列表查询：customerId 为空 = 全客户（待办聚合用） */
export declare const CustomerFollowupListQuerySchema: z.ZodObject<{
    customerId: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    customerId?: string | undefined;
}, {
    customerId?: string | undefined;
}>;
export type CustomerFollowupListQuery = z.infer<typeof CustomerFollowupListQuerySchema>;
export declare const CreateCustomerFollowupRequestSchema: z.ZodObject<{
    content: z.ZodString;
    nextAt: z.ZodOptional<z.ZodNullable<z.ZodString>>;
}, "strip", z.ZodTypeAny, {
    content: string;
    nextAt?: string | null | undefined;
}, {
    content: string;
    nextAt?: string | null | undefined;
}>;
export type CreateCustomerFollowupRequest = z.infer<typeof CreateCustomerFollowupRequestSchema>;
export declare const UpdateCustomerFollowupRequestSchema: z.ZodObject<{
    content: z.ZodOptional<z.ZodString>;
    nextAt: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    done: z.ZodOptional<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    content?: string | undefined;
    nextAt?: string | null | undefined;
    done?: boolean | undefined;
}, {
    content?: string | undefined;
    nextAt?: string | null | undefined;
    done?: boolean | undefined;
}>;
export type UpdateCustomerFollowupRequest = z.infer<typeof UpdateCustomerFollowupRequestSchema>;
/** 余额流水：充值 topup / 余额支付 consume */
export declare const BalanceTransactionKindSchema: z.ZodEnum<["topup", "consume"]>;
export type BalanceTransactionKind = z.infer<typeof BalanceTransactionKindSchema>;
export declare const BalanceTransactionSchema: z.ZodObject<{
    id: z.ZodString;
    tenantId: z.ZodString;
    customerId: z.ZodString;
    kind: z.ZodEnum<["topup", "consume"]>;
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
    balanceAfter: z.ZodObject<{
        amount: z.ZodNumber;
        currency: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        amount: number;
        currency: string;
    }, {
        amount: number;
        currency: string;
    }>;
    remark: z.ZodNullable<z.ZodString>;
    createdAt: z.ZodString;
}, "strip", z.ZodTypeAny, {
    amount: {
        amount: number;
        currency: string;
    };
    id: string;
    tenantId: string;
    createdAt: string;
    customerId: string;
    kind: "topup" | "consume";
    balanceAfter: {
        amount: number;
        currency: string;
    };
    remark: string | null;
}, {
    amount: {
        amount: number;
        currency: string;
    };
    id: string;
    tenantId: string;
    createdAt: string;
    customerId: string;
    kind: "topup" | "consume";
    balanceAfter: {
        amount: number;
        currency: string;
    };
    remark: string | null;
}>;
export type BalanceTransaction = z.infer<typeof BalanceTransactionSchema>;
/** 充值：金额为分，必须 >0 */
export declare const TopupRequestSchema: z.ZodObject<{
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
    remark: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    amount: {
        amount: number;
        currency: string;
    };
    remark?: string | undefined;
}, {
    amount: {
        amount: number;
        currency: string;
    };
    remark?: string | undefined;
}>;
export type TopupRequest = z.infer<typeof TopupRequestSchema>;
/** 余额流水列表查询：始终按客户查 */
export declare const BalanceTransactionListQuerySchema: z.ZodObject<{
    customerId: z.ZodString;
}, "strip", z.ZodTypeAny, {
    customerId: string;
}, {
    customerId: string;
}>;
export type BalanceTransactionListQuery = z.infer<typeof BalanceTransactionListQuerySchema>;
export declare const CreateCustomerRequestSchema: z.ZodObject<{
    code: z.ZodString;
    name: z.ZodString;
    phone: z.ZodOptional<z.ZodString>;
    level: z.ZodDefault<z.ZodEnum<["regular", "vip"]>>;
    /** 不传或传 null = 不限额 */
    creditLimit: z.ZodOptional<z.ZodNullable<z.ZodEffects<z.ZodObject<{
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
    }>>>;
}, "strip", z.ZodTypeAny, {
    code: string;
    name: string;
    level: "regular" | "vip";
    phone?: string | undefined;
    creditLimit?: {
        amount: number;
        currency: string;
    } | null | undefined;
}, {
    code: string;
    name: string;
    phone?: string | undefined;
    level?: "regular" | "vip" | undefined;
    creditLimit?: {
        amount: number;
        currency: string;
    } | null | undefined;
}>;
/** 客户端可省 level（默认 regular）：用 z.input 而非 z.infer，否则省略 level 的调用方通不过类型检查 */
export type CreateCustomerRequest = z.input<typeof CreateCustomerRequestSchema>;
/** 客户编辑：只传要改的字段，编码不可改；creditLimit 传 null = 改回不限额，不传 = 不动 */
export declare const UpdateCustomerRequestSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    phone: z.ZodOptional<z.ZodString>;
    level: z.ZodOptional<z.ZodEnum<["regular", "vip"]>>;
    enabled: z.ZodOptional<z.ZodBoolean>;
    creditLimit: z.ZodOptional<z.ZodNullable<z.ZodEffects<z.ZodObject<{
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
    }>>>;
}, "strip", z.ZodTypeAny, {
    name?: string | undefined;
    enabled?: boolean | undefined;
    phone?: string | undefined;
    level?: "regular" | "vip" | undefined;
    creditLimit?: {
        amount: number;
        currency: string;
    } | null | undefined;
}, {
    name?: string | undefined;
    enabled?: boolean | undefined;
    phone?: string | undefined;
    level?: "regular" | "vip" | undefined;
    creditLimit?: {
        amount: number;
        currency: string;
    } | null | undefined;
}>;
export type UpdateCustomerRequest = z.infer<typeof UpdateCustomerRequestSchema>;
export declare const CustomerPageSchema: z.ZodObject<{
    items: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        tenantId: z.ZodString;
        code: z.ZodString;
        name: z.ZodString;
        phone: z.ZodNullable<z.ZodString>;
        level: z.ZodEnum<["regular", "vip"]>;
        enabled: z.ZodBoolean;
        totalSpent: z.ZodObject<{
            amount: z.ZodNumber;
            currency: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            amount: number;
            currency: string;
        }, {
            amount: number;
            currency: string;
        }>;
        balance: z.ZodObject<{
            amount: z.ZodNumber;
            currency: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            amount: number;
            currency: string;
        }, {
            amount: number;
            currency: string;
        }>;
        creditLimit: z.ZodNullable<z.ZodObject<{
            amount: z.ZodNumber;
            currency: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            amount: number;
            currency: string;
        }, {
            amount: number;
            currency: string;
        }>>;
        createdAt: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        code: string;
        id: string;
        tenantId: string;
        createdAt: string;
        name: string;
        enabled: boolean;
        phone: string | null;
        level: "regular" | "vip";
        totalSpent: {
            amount: number;
            currency: string;
        };
        balance: {
            amount: number;
            currency: string;
        };
        creditLimit: {
            amount: number;
            currency: string;
        } | null;
    }, {
        code: string;
        id: string;
        tenantId: string;
        createdAt: string;
        name: string;
        enabled: boolean;
        phone: string | null;
        level: "regular" | "vip";
        totalSpent: {
            amount: number;
            currency: string;
        };
        balance: {
            amount: number;
            currency: string;
        };
        creditLimit: {
            amount: number;
            currency: string;
        } | null;
    }>, "many">;
    total: z.ZodNumber;
    page: z.ZodNumber;
    pageSize: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    page: number;
    pageSize: number;
    items: {
        code: string;
        id: string;
        tenantId: string;
        createdAt: string;
        name: string;
        enabled: boolean;
        phone: string | null;
        level: "regular" | "vip";
        totalSpent: {
            amount: number;
            currency: string;
        };
        balance: {
            amount: number;
            currency: string;
        };
        creditLimit: {
            amount: number;
            currency: string;
        } | null;
    }[];
    total: number;
}, {
    page: number;
    pageSize: number;
    items: {
        code: string;
        id: string;
        tenantId: string;
        createdAt: string;
        name: string;
        enabled: boolean;
        phone: string | null;
        level: "regular" | "vip";
        totalSpent: {
            amount: number;
            currency: string;
        };
        balance: {
            amount: number;
            currency: string;
        };
        creditLimit: {
            amount: number;
            currency: string;
        } | null;
    }[];
    total: number;
}>;
export type CustomerPage = z.infer<typeof CustomerPageSchema>;
/**
 * 应收账龄分桶：起算 = 订单 createdAt 自然日（Asia/Shanghai），
 * ageDays = 今天 − 下单日（自然日差，≥0）。
 * within30: 0–30 天，days31to60: 31–60 天，days61to90: 61–90 天，over90: ≥91 天。
 * 账龄只统计 unsettled>0 且 confirmed/paid/fulfilled 的订单（草稿不进账龄）。
 */
export declare const ReceivableAgingBucketSchema: z.ZodEnum<["within30", "days31to60", "days61to90", "over90"]>;
export type ReceivableAgingBucket = z.infer<typeof ReceivableAgingBucketSchema>;
/** 四个账龄桶的未核销金额（分）；四桶之和 = receivableTotal */
export declare const AgingBucketsSchema: z.ZodObject<{
    within30: z.ZodObject<{
        amount: z.ZodNumber;
        currency: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        amount: number;
        currency: string;
    }, {
        amount: number;
        currency: string;
    }>;
    days31to60: z.ZodObject<{
        amount: z.ZodNumber;
        currency: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        amount: number;
        currency: string;
    }, {
        amount: number;
        currency: string;
    }>;
    days61to90: z.ZodObject<{
        amount: z.ZodNumber;
        currency: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        amount: number;
        currency: string;
    }, {
        amount: number;
        currency: string;
    }>;
    over90: z.ZodObject<{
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
    within30: {
        amount: number;
        currency: string;
    };
    days31to60: {
        amount: number;
        currency: string;
    };
    days61to90: {
        amount: number;
        currency: string;
    };
    over90: {
        amount: number;
        currency: string;
    };
}, {
    within30: {
        amount: number;
        currency: string;
    };
    days31to60: {
        amount: number;
        currency: string;
    };
    days61to90: {
        amount: number;
        currency: string;
    };
    over90: {
        amount: number;
        currency: string;
    };
}>;
export type AgingBuckets = z.infer<typeof AgingBucketsSchema>;
/**
 * 客户应收账龄行（GET finance/receivable-aging）：
 * - creditUsed（已用额度）= draft/confirmed/paid/fulfilled 订单 unsettled 之和
 *   （含草稿：建单即占额度、取消自动释放；与财务应收的区别仅在含 draft）；
 * - receivableTotal（当前应收）= confirmed/paid/fulfilled 订单 unsettled 之和
 *   （与应收明细同口径；单订单 unsettled = 净应收（总额−退款 floor 0）− 已核销，
 *   2026-12-07 分界前 paid/fulfilled 且无核销的旧单 unsettled=0）；
 * - overLimit = creditLimit 非 null 且 creditUsed > creditLimit；
 * - oldestDays / orderCount 只看账龄口径订单（unsettled>0 且 confirmed/paid/fulfilled），
 *   无此类订单时 oldestDays=0、orderCount=0。
 * 列表只列 receivableTotal>0 或 overLimit 的客户，无应收且未超额度的客户不列。
 */
export declare const CustomerReceivableAgingRowSchema: z.ZodObject<{
    customerId: z.ZodString;
    customerCode: z.ZodString;
    customerName: z.ZodString;
    creditLimit: z.ZodNullable<z.ZodObject<{
        amount: z.ZodNumber;
        currency: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        amount: number;
        currency: string;
    }, {
        amount: number;
        currency: string;
    }>>;
    creditUsed: z.ZodObject<{
        amount: z.ZodNumber;
        currency: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        amount: number;
        currency: string;
    }, {
        amount: number;
        currency: string;
    }>;
    overLimit: z.ZodBoolean;
    receivableTotal: z.ZodObject<{
        amount: z.ZodNumber;
        currency: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        amount: number;
        currency: string;
    }, {
        amount: number;
        currency: string;
    }>;
    oldestDays: z.ZodNumber;
    orderCount: z.ZodNumber;
    buckets: z.ZodObject<{
        within30: z.ZodObject<{
            amount: z.ZodNumber;
            currency: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            amount: number;
            currency: string;
        }, {
            amount: number;
            currency: string;
        }>;
        days31to60: z.ZodObject<{
            amount: z.ZodNumber;
            currency: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            amount: number;
            currency: string;
        }, {
            amount: number;
            currency: string;
        }>;
        days61to90: z.ZodObject<{
            amount: z.ZodNumber;
            currency: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            amount: number;
            currency: string;
        }, {
            amount: number;
            currency: string;
        }>;
        over90: z.ZodObject<{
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
        within30: {
            amount: number;
            currency: string;
        };
        days31to60: {
            amount: number;
            currency: string;
        };
        days61to90: {
            amount: number;
            currency: string;
        };
        over90: {
            amount: number;
            currency: string;
        };
    }, {
        within30: {
            amount: number;
            currency: string;
        };
        days31to60: {
            amount: number;
            currency: string;
        };
        days61to90: {
            amount: number;
            currency: string;
        };
        over90: {
            amount: number;
            currency: string;
        };
    }>;
}, "strip", z.ZodTypeAny, {
    customerId: string;
    creditLimit: {
        amount: number;
        currency: string;
    } | null;
    customerCode: string;
    customerName: string;
    creditUsed: {
        amount: number;
        currency: string;
    };
    overLimit: boolean;
    receivableTotal: {
        amount: number;
        currency: string;
    };
    oldestDays: number;
    orderCount: number;
    buckets: {
        within30: {
            amount: number;
            currency: string;
        };
        days31to60: {
            amount: number;
            currency: string;
        };
        days61to90: {
            amount: number;
            currency: string;
        };
        over90: {
            amount: number;
            currency: string;
        };
    };
}, {
    customerId: string;
    creditLimit: {
        amount: number;
        currency: string;
    } | null;
    customerCode: string;
    customerName: string;
    creditUsed: {
        amount: number;
        currency: string;
    };
    overLimit: boolean;
    receivableTotal: {
        amount: number;
        currency: string;
    };
    oldestDays: number;
    orderCount: number;
    buckets: {
        within30: {
            amount: number;
            currency: string;
        };
        days31to60: {
            amount: number;
            currency: string;
        };
        days61to90: {
            amount: number;
            currency: string;
        };
        over90: {
            amount: number;
            currency: string;
        };
    };
}>;
export type CustomerReceivableAgingRow = z.infer<typeof CustomerReceivableAgingRowSchema>;
export declare const CustomerReceivableAgingPageSchema: z.ZodObject<{
    items: z.ZodArray<z.ZodObject<{
        customerId: z.ZodString;
        customerCode: z.ZodString;
        customerName: z.ZodString;
        creditLimit: z.ZodNullable<z.ZodObject<{
            amount: z.ZodNumber;
            currency: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            amount: number;
            currency: string;
        }, {
            amount: number;
            currency: string;
        }>>;
        creditUsed: z.ZodObject<{
            amount: z.ZodNumber;
            currency: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            amount: number;
            currency: string;
        }, {
            amount: number;
            currency: string;
        }>;
        overLimit: z.ZodBoolean;
        receivableTotal: z.ZodObject<{
            amount: z.ZodNumber;
            currency: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            amount: number;
            currency: string;
        }, {
            amount: number;
            currency: string;
        }>;
        oldestDays: z.ZodNumber;
        orderCount: z.ZodNumber;
        buckets: z.ZodObject<{
            within30: z.ZodObject<{
                amount: z.ZodNumber;
                currency: z.ZodString;
            }, "strip", z.ZodTypeAny, {
                amount: number;
                currency: string;
            }, {
                amount: number;
                currency: string;
            }>;
            days31to60: z.ZodObject<{
                amount: z.ZodNumber;
                currency: z.ZodString;
            }, "strip", z.ZodTypeAny, {
                amount: number;
                currency: string;
            }, {
                amount: number;
                currency: string;
            }>;
            days61to90: z.ZodObject<{
                amount: z.ZodNumber;
                currency: z.ZodString;
            }, "strip", z.ZodTypeAny, {
                amount: number;
                currency: string;
            }, {
                amount: number;
                currency: string;
            }>;
            over90: z.ZodObject<{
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
            within30: {
                amount: number;
                currency: string;
            };
            days31to60: {
                amount: number;
                currency: string;
            };
            days61to90: {
                amount: number;
                currency: string;
            };
            over90: {
                amount: number;
                currency: string;
            };
        }, {
            within30: {
                amount: number;
                currency: string;
            };
            days31to60: {
                amount: number;
                currency: string;
            };
            days61to90: {
                amount: number;
                currency: string;
            };
            over90: {
                amount: number;
                currency: string;
            };
        }>;
    }, "strip", z.ZodTypeAny, {
        customerId: string;
        creditLimit: {
            amount: number;
            currency: string;
        } | null;
        customerCode: string;
        customerName: string;
        creditUsed: {
            amount: number;
            currency: string;
        };
        overLimit: boolean;
        receivableTotal: {
            amount: number;
            currency: string;
        };
        oldestDays: number;
        orderCount: number;
        buckets: {
            within30: {
                amount: number;
                currency: string;
            };
            days31to60: {
                amount: number;
                currency: string;
            };
            days61to90: {
                amount: number;
                currency: string;
            };
            over90: {
                amount: number;
                currency: string;
            };
        };
    }, {
        customerId: string;
        creditLimit: {
            amount: number;
            currency: string;
        } | null;
        customerCode: string;
        customerName: string;
        creditUsed: {
            amount: number;
            currency: string;
        };
        overLimit: boolean;
        receivableTotal: {
            amount: number;
            currency: string;
        };
        oldestDays: number;
        orderCount: number;
        buckets: {
            within30: {
                amount: number;
                currency: string;
            };
            days31to60: {
                amount: number;
                currency: string;
            };
            days61to90: {
                amount: number;
                currency: string;
            };
            over90: {
                amount: number;
                currency: string;
            };
        };
    }>, "many">;
    total: z.ZodNumber;
    page: z.ZodNumber;
    pageSize: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    page: number;
    pageSize: number;
    items: {
        customerId: string;
        creditLimit: {
            amount: number;
            currency: string;
        } | null;
        customerCode: string;
        customerName: string;
        creditUsed: {
            amount: number;
            currency: string;
        };
        overLimit: boolean;
        receivableTotal: {
            amount: number;
            currency: string;
        };
        oldestDays: number;
        orderCount: number;
        buckets: {
            within30: {
                amount: number;
                currency: string;
            };
            days31to60: {
                amount: number;
                currency: string;
            };
            days61to90: {
                amount: number;
                currency: string;
            };
            over90: {
                amount: number;
                currency: string;
            };
        };
    }[];
    total: number;
}, {
    page: number;
    pageSize: number;
    items: {
        customerId: string;
        creditLimit: {
            amount: number;
            currency: string;
        } | null;
        customerCode: string;
        customerName: string;
        creditUsed: {
            amount: number;
            currency: string;
        };
        overLimit: boolean;
        receivableTotal: {
            amount: number;
            currency: string;
        };
        oldestDays: number;
        orderCount: number;
        buckets: {
            within30: {
                amount: number;
                currency: string;
            };
            days31to60: {
                amount: number;
                currency: string;
            };
            days61to90: {
                amount: number;
                currency: string;
            };
            over90: {
                amount: number;
                currency: string;
            };
        };
    }[];
    total: number;
}>;
export type CustomerReceivableAgingPage = z.infer<typeof CustomerReceivableAgingPageSchema>;
/**
 * 单客户信用汇总（GET customers/:id/credit-summary）：
 * 口径与 CustomerReceivableAgingRowSchema 一致；creditAvailable 不限额时为 null，
 * 否则 max(0, creditLimit − creditUsed)。
 * orders 明细 = 占额度且 unsettled>0 的订单（draft/confirmed/paid/fulfilled，
 * 含草稿以便看清 creditUsed 与 receivableTotal 的差额来源），按 ageDays 降序；
 * 其中 buckets / oldestDays / receivableTotal 仍只计 confirmed/paid/fulfilled。
 * settled = 已核销（上限净应收，分界前旧单按旧口径 settled=净应收），
 * unsettled = 净应收 − settled，total = 订单总额。
 */
export declare const CustomerCreditSummarySchema: z.ZodObject<{
    customerId: z.ZodString;
    creditLimit: z.ZodNullable<z.ZodObject<{
        amount: z.ZodNumber;
        currency: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        amount: number;
        currency: string;
    }, {
        amount: number;
        currency: string;
    }>>;
    creditUsed: z.ZodObject<{
        amount: z.ZodNumber;
        currency: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        amount: number;
        currency: string;
    }, {
        amount: number;
        currency: string;
    }>;
    creditAvailable: z.ZodNullable<z.ZodObject<{
        amount: z.ZodNumber;
        currency: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        amount: number;
        currency: string;
    }, {
        amount: number;
        currency: string;
    }>>;
    receivableTotal: z.ZodObject<{
        amount: z.ZodNumber;
        currency: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        amount: number;
        currency: string;
    }, {
        amount: number;
        currency: string;
    }>;
    overLimit: z.ZodBoolean;
    oldestDays: z.ZodNumber;
    buckets: z.ZodObject<{
        within30: z.ZodObject<{
            amount: z.ZodNumber;
            currency: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            amount: number;
            currency: string;
        }, {
            amount: number;
            currency: string;
        }>;
        days31to60: z.ZodObject<{
            amount: z.ZodNumber;
            currency: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            amount: number;
            currency: string;
        }, {
            amount: number;
            currency: string;
        }>;
        days61to90: z.ZodObject<{
            amount: z.ZodNumber;
            currency: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            amount: number;
            currency: string;
        }, {
            amount: number;
            currency: string;
        }>;
        over90: z.ZodObject<{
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
        within30: {
            amount: number;
            currency: string;
        };
        days31to60: {
            amount: number;
            currency: string;
        };
        days61to90: {
            amount: number;
            currency: string;
        };
        over90: {
            amount: number;
            currency: string;
        };
    }, {
        within30: {
            amount: number;
            currency: string;
        };
        days31to60: {
            amount: number;
            currency: string;
        };
        days61to90: {
            amount: number;
            currency: string;
        };
        over90: {
            amount: number;
            currency: string;
        };
    }>;
    orders: z.ZodArray<z.ZodObject<{
        orderId: z.ZodString;
        orderNo: z.ZodString;
        status: z.ZodEnum<["draft", "confirmed", "paid", "fulfilled", "cancelled"]>;
        createdAt: z.ZodString;
        ageDays: z.ZodNumber;
        total: z.ZodObject<{
            amount: z.ZodNumber;
            currency: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            amount: number;
            currency: string;
        }, {
            amount: number;
            currency: string;
        }>;
        settled: z.ZodObject<{
            amount: z.ZodNumber;
            currency: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            amount: number;
            currency: string;
        }, {
            amount: number;
            currency: string;
        }>;
        unsettled: z.ZodObject<{
            amount: z.ZodNumber;
            currency: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            amount: number;
            currency: string;
        }, {
            amount: number;
            currency: string;
        }>;
        bucket: z.ZodEnum<["within30", "days31to60", "days61to90", "over90"]>;
    }, "strip", z.ZodTypeAny, {
        status: "draft" | "confirmed" | "paid" | "fulfilled" | "cancelled";
        total: {
            amount: number;
            currency: string;
        };
        createdAt: string;
        orderId: string;
        orderNo: string;
        ageDays: number;
        settled: {
            amount: number;
            currency: string;
        };
        unsettled: {
            amount: number;
            currency: string;
        };
        bucket: "within30" | "days31to60" | "days61to90" | "over90";
    }, {
        status: "draft" | "confirmed" | "paid" | "fulfilled" | "cancelled";
        total: {
            amount: number;
            currency: string;
        };
        createdAt: string;
        orderId: string;
        orderNo: string;
        ageDays: number;
        settled: {
            amount: number;
            currency: string;
        };
        unsettled: {
            amount: number;
            currency: string;
        };
        bucket: "within30" | "days31to60" | "days61to90" | "over90";
    }>, "many">;
}, "strip", z.ZodTypeAny, {
    customerId: string;
    creditLimit: {
        amount: number;
        currency: string;
    } | null;
    creditUsed: {
        amount: number;
        currency: string;
    };
    overLimit: boolean;
    receivableTotal: {
        amount: number;
        currency: string;
    };
    oldestDays: number;
    buckets: {
        within30: {
            amount: number;
            currency: string;
        };
        days31to60: {
            amount: number;
            currency: string;
        };
        days61to90: {
            amount: number;
            currency: string;
        };
        over90: {
            amount: number;
            currency: string;
        };
    };
    creditAvailable: {
        amount: number;
        currency: string;
    } | null;
    orders: {
        status: "draft" | "confirmed" | "paid" | "fulfilled" | "cancelled";
        total: {
            amount: number;
            currency: string;
        };
        createdAt: string;
        orderId: string;
        orderNo: string;
        ageDays: number;
        settled: {
            amount: number;
            currency: string;
        };
        unsettled: {
            amount: number;
            currency: string;
        };
        bucket: "within30" | "days31to60" | "days61to90" | "over90";
    }[];
}, {
    customerId: string;
    creditLimit: {
        amount: number;
        currency: string;
    } | null;
    creditUsed: {
        amount: number;
        currency: string;
    };
    overLimit: boolean;
    receivableTotal: {
        amount: number;
        currency: string;
    };
    oldestDays: number;
    buckets: {
        within30: {
            amount: number;
            currency: string;
        };
        days31to60: {
            amount: number;
            currency: string;
        };
        days61to90: {
            amount: number;
            currency: string;
        };
        over90: {
            amount: number;
            currency: string;
        };
    };
    creditAvailable: {
        amount: number;
        currency: string;
    } | null;
    orders: {
        status: "draft" | "confirmed" | "paid" | "fulfilled" | "cancelled";
        total: {
            amount: number;
            currency: string;
        };
        createdAt: string;
        orderId: string;
        orderNo: string;
        ageDays: number;
        settled: {
            amount: number;
            currency: string;
        };
        unsettled: {
            amount: number;
            currency: string;
        };
        bucket: "within30" | "days31to60" | "days61to90" | "over90";
    }[];
}>;
export type CustomerCreditSummary = z.infer<typeof CustomerCreditSummarySchema>;
