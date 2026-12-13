"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MovementListPageSchema = exports.MovementListQuerySchema = exports.MovementRowSchema = exports.MovementTypeSchema = exports.RecentActivitySchema = exports.PayablePageSchema = exports.PayableRowSchema = exports.ReceivablePageSchema = exports.ReceivableRowSchema = exports.FinanceSummarySchema = exports.TodoListPageSchema = exports.TodoListQuerySchema = exports.TodoItemSchema = exports.PurchaseReportSchema = exports.TodoTypeSchema = exports.ReportSummarySchema = exports.OverviewSummarySchema = exports.ReportQuerySchema = exports.ReportRangeSchema = void 0;
const zod_1 = require("zod");
const common_1 = require("./common");
const purchase_1 = require("./purchase");
const sales_1 = require("./sales");
/**
 * 仪表盘汇总契约：聚合页（经营概览 / 报表 / 待办 / 应收应付 / 设置日志 / 库存流水）
 * 不再从列表接口拉全量 pageSize: 200 后在前端聚合，统一走服务端汇总。
 * 金额一律以“分”为单位的非负整数。
 */
/** 报表区间：7d/30d/month 为等长分桶；12m = 近 12 个月、按月分桶 */
exports.ReportRangeSchema = zod_1.z.enum(['7d', '30d', 'month', '12m']);
/** GET /dashboard/report 的 query：range 缺省为 7d */
exports.ReportQuerySchema = zod_1.z.object({
    range: exports.ReportRangeSchema.default('7d'),
});
exports.OverviewSummarySchema = zod_1.z.object({
    /** 全部订单 total.amount 之和（含已取消），单位：分 */
    salesAmount: zod_1.z.number().int().nonnegative(),
    orderCount: zod_1.z.number().int().nonnegative(),
    fulfilledCount: zod_1.z.number().int().nonnegative(),
    availableStock: zod_1.z.number().int().nonnegative(),
    reservedStock: zod_1.z.number().int().nonnegative(),
    /** 可用量 < 20 的批次数 */
    warningCount: zod_1.z.number().int().nonnegative(),
    statusDist: zod_1.z.array(zod_1.z.object({
        status: sales_1.OrderStatusSchema,
        count: zod_1.z.number().int().nonnegative(),
    })),
    /** 近 7 个自然日（服务端 UTC 日），date 为 YYYY-MM-DD */
    trend7: zod_1.z.array(zod_1.z.object({
        date: zod_1.z.string(),
        amount: zod_1.z.number().int().nonnegative(),
    })),
    /** 近 30 个自然日（与 trend7 同口径，供概览趋势图切换） */
    trend30: zod_1.z.array(zod_1.z.object({
        date: zod_1.z.string(),
        amount: zod_1.z.number().int().nonnegative(),
    })),
    /** 按订单行数量取前 5；SKU 缺失时 code 为 skuId 前 8 位、spec 为空串 */
    ranking: zod_1.z.array(zod_1.z.object({
        skuId: zod_1.z.string().uuid(),
        code: zod_1.z.string(),
        spec: zod_1.z.string(),
        qty: zod_1.z.number().int().nonnegative(),
    })),
    /** 批次按 availableQty 升序取前 4；SKU 缺失时 skuCode 为 '—' */
    lowStock: zod_1.z.array(zod_1.z.object({
        batchCode: zod_1.z.string(),
        skuCode: zod_1.z.string(),
        availableQty: zod_1.z.number().int().nonnegative(),
        reservedQty: zod_1.z.number().int().nonnegative(),
        totalQty: zod_1.z.number().int().nonnegative(),
    })),
    /** 按 code 升序第一个 SKU，无 SKU 时为 null */
    firstSku: zod_1.z.object({ id: zod_1.z.string().uuid(), code: zod_1.z.string() }).nullable(),
    /**
     * 卖点卡（概览直达对应页，数字与目标页同口径）：
     * receivableAgingTotal = 应收账龄页各客户 receivableTotal 之和（分），
     * agingCustomerCount = 账龄页列出的客户数（有应收或超额度）；
     * expiringLotCount / expiredLotCount 与报表 expiryOverview 同口径
     * （临期 = 到期日在 [今天, 今天+30天]，过期 = 到期日 < 今天，上海自然日）；
     * autoVouchersThisMonth = 本月（上海自然月）业务自动生成的凭证数
     * （sourceType 非 manual / reversal 且未作废），点进会计凭证页。
     */
    receivableAgingTotal: zod_1.z.number().int().nonnegative(),
    agingCustomerCount: zod_1.z.number().int().nonnegative(),
    expiringLotCount: zod_1.z.number().int().nonnegative(),
    expiredLotCount: zod_1.z.number().int().nonnegative(),
    autoVouchersThisMonth: zod_1.z.number().int().nonnegative(),
});
exports.ReportSummarySchema = zod_1.z.object({
    range: exports.ReportRangeSchema,
    /** 7d/30d/month 为 6 个等长桶、label 为桶首日 M-D；12m 为近 12 个月按月桶；amount 单位：分 */
    buckets: zod_1.z.array(zod_1.z.object({
        label: zod_1.z.string(),
        amount: zod_1.z.number().int().nonnegative(),
    })),
    /** 按 amount 降序；change 为数量相对上一区间的变化百分比，上一区间为 0 时为 null */
    ranking: zod_1.z.array(zod_1.z.object({
        skuId: zod_1.z.string().uuid(),
        code: zod_1.z.string(),
        spec: zod_1.z.string(),
        qty: zod_1.z.number().int().nonnegative(),
        amount: zod_1.z.number().int().nonnegative(),
        change: zod_1.z.number().nullable(),
    })),
    /** 全部 SKU：days 为库存周转天数（1 位小数），无销量时为 null；pct 相对最大 days */
    turnover: zod_1.z.array(zod_1.z.object({
        name: zod_1.z.string(),
        stock: zod_1.z.number().int().nonnegative(),
        days: zod_1.z.number().nullable(),
        pct: zod_1.z.number().int().nonnegative(),
    })),
    /** 区间内无销量的 SKU */
    slow: zod_1.z.array(zod_1.z.object({
        name: zod_1.z.string(),
        stock: zod_1.z.number().int().nonnegative(),
    })),
    /**
     * 毛利：按订单行算（销售额 = 行单价×数量，成本 = SKU 成本价×数量，只计非 cancelled 订单）。
     * cost/gross/marginRate 为 null 表示该 SKU 未维护成本价；汇总只计已维护成本的 SKU，
     * 全部未维护时 totalGross/marginRate 为 null；marginRate 为毛利率百分比（1 位小数）。
     */
    gross: zod_1.z.object({
        totalAmount: zod_1.z.number().int().nonnegative(),
        totalCost: zod_1.z.number().int().nonnegative(),
        totalGross: zod_1.z.number().int().nullable(),
        marginRate: zod_1.z.number().nullable(),
        rows: zod_1.z.array(zod_1.z.object({
            skuId: zod_1.z.string().uuid(),
            code: zod_1.z.string(),
            spec: zod_1.z.string(),
            qty: zod_1.z.number().int().nonnegative(),
            amount: zod_1.z.number().int().nonnegative(),
            cost: zod_1.z.number().int().nullable(),
            gross: zod_1.z.number().int().nullable(),
            marginRate: zod_1.z.number().nullable(),
        })),
    }),
    /**
     * 客户销售排行：与 SKU ranking 同口径（区间内非 cancelled 订单），
     * 按 amount（分）降序、最多 10 条；orderCount 为订单数、qty 为订单行数量合计；
     * change 为 amount 相对上一等长区间的变化百分比，上一区间 amount 为 0 时为 null。
     */
    customerRanking: zod_1.z.array(zod_1.z.object({
        customerId: zod_1.z.string().uuid(),
        name: zod_1.z.string(),
        orderCount: zod_1.z.number().int().nonnegative(),
        qty: zod_1.z.number().int().nonnegative(),
        amount: zod_1.z.number().int().nonnegative(),
        change: zod_1.z.number().nullable(),
    })),
    /**
     * 效期库存概览：当前快照，不随报表区间变化。
     * 临期 = 到期日在 [今天, 今天+30天]、过期 = 到期日 < 今天（均按 Asia/Shanghai 自然日）；
     * expiringQty/expiredQty 为对应批次 totalQty 合计；
     * noExpiryLots 为 expiryDate 为 null（无期限）的批次数。
     */
    expiryOverview: zod_1.z.object({
        expiringLots: zod_1.z.number().int().nonnegative(),
        expiringQty: zod_1.z.number().int().nonnegative(),
        expiredLots: zod_1.z.number().int().nonnegative(),
        expiredQty: zod_1.z.number().int().nonnegative(),
        noExpiryLots: zod_1.z.number().int().nonnegative(),
    }),
});
/** expiry = 效期预警待办（临期/过期批次） */
exports.TodoTypeSchema = zod_1.z.enum(['order', 'warning', 'notice', 'rma', 'transfer', 'stocktake', 'purchase', 'shipment', 'invoice', 'followup', 'exchange', 'expiry']);
/**
 * 采购报表：按采购单创建时间分桶（与 getReport 同口径）；receivedRate 为已入库金额占比，
 * 无采购单时为 null。supplierRanking 按采购金额降序；statusCounts 覆盖全部七种状态（含 0）。
 */
exports.PurchaseReportSchema = zod_1.z.object({
    range: exports.ReportRangeSchema,
    /** 7d/30d/month 为 6 个等长桶、label 为桶首日 M-D；12m 为近 12 个月按月桶；amount 单位：分（采购单总额） */
    buckets: zod_1.z.array(zod_1.z.object({
        label: zod_1.z.string(),
        amount: zod_1.z.number().int().nonnegative(),
    })),
    supplierRanking: zod_1.z.array(zod_1.z.object({
        supplierId: zod_1.z.string().uuid(),
        name: zod_1.z.string(),
        amount: zod_1.z.number().int().nonnegative(),
        count: zod_1.z.number().int().nonnegative(),
    })),
    statusCounts: zod_1.z.array(zod_1.z.object({
        status: purchase_1.PurchaseOrderStatusSchema,
        count: zod_1.z.number().int().nonnegative(),
        amount: zod_1.z.number().int().nonnegative(),
    })),
    /** 已入库（received）金额 / 全部采购单总额，无采购单时为 null */
    receivedRate: zod_1.z.number().nullable(),
});
exports.TodoItemSchema = zod_1.z.object({
    id: zod_1.z.string(),
    type: exports.TodoTypeSchema,
    typeLabel: zod_1.z.string(),
    cls: zod_1.z.string(),
    title: zod_1.z.string(),
    refNo: zod_1.z.string(),
    actor: zod_1.z.string(),
    /** ISO 时间串；预警类无时间时为空串 */
    time: zod_1.z.string(),
    done: zod_1.z.boolean(),
    action: zod_1.z.string(),
    to: zod_1.z.string(),
});
exports.TodoListQuerySchema = common_1.PageQueryParamsSchema.extend({
    type: exports.TodoTypeSchema.optional(),
    status: zod_1.z.enum(['pending', 'done']).optional(),
    keyword: zod_1.z.string().optional(),
});
exports.TodoListPageSchema = (0, common_1.pageResult)(exports.TodoItemSchema);
exports.FinanceSummarySchema = zod_1.z.object({
    receivable: zod_1.z.number().int().nonnegative(),
    payable: zod_1.z.number().int().nonnegative(),
    receivedThisMonth: zod_1.z.number().int().nonnegative(),
    paidThisMonth: zod_1.z.number().int().nonnegative(),
});
exports.ReceivableRowSchema = zod_1.z.object({
    id: zod_1.z.string().uuid(),
    orderNo: zod_1.z.string(),
    status: sales_1.OrderStatusSchema,
    amount: zod_1.z.number().int().nonnegative(),
    currency: zod_1.z.string().length(3),
    settled: zod_1.z.number().int().nonnegative(),
    unsettled: zod_1.z.number().int().nonnegative(),
    /** 该单已退款金额：已退款的退货单按订单汇总，冲减已核销（settled 为净已收） */
    refunded: zod_1.z.number().int().nonnegative(),
    createdAt: zod_1.z.string(),
});
exports.ReceivablePageSchema = (0, common_1.pageResult)(exports.ReceivableRowSchema);
/** 应付行：由采购订单派生，与应收行同结构（单号为采购单号） */
exports.PayableRowSchema = zod_1.z.object({
    id: zod_1.z.string().uuid(),
    orderNo: zod_1.z.string(),
    status: purchase_1.PurchaseOrderStatusSchema,
    amount: zod_1.z.number().int().nonnegative(),
    currency: zod_1.z.string().length(3),
    settled: zod_1.z.number().int().nonnegative(),
    unsettled: zod_1.z.number().int().nonnegative(),
    createdAt: zod_1.z.string(),
});
exports.PayablePageSchema = (0, common_1.pageResult)(exports.PayableRowSchema);
exports.RecentActivitySchema = zod_1.z.array(zod_1.z.object({
    text: zod_1.z.string(),
    meta: zod_1.z.string(),
    time: zod_1.z.string(),
}));
exports.MovementTypeSchema = zod_1.z.enum(['outbound', 'reserve', 'inbound', 'transfer', 'adjust']);
exports.MovementRowSchema = zod_1.z.object({
    id: zod_1.z.string(),
    type: exports.MovementTypeSchema,
    typeLabel: zod_1.z.string(),
    cls: zod_1.z.string(),
    batch: zod_1.z.string(),
    skuId: zod_1.z.string().uuid(),
    skuName: zod_1.z.string(),
    delta: zod_1.z.number().int(),
    refNo: zod_1.z.string(),
    actor: zod_1.z.string(),
    time: zod_1.z.string(),
});
exports.MovementListQuerySchema = common_1.PageQueryParamsSchema.extend({
    type: exports.MovementTypeSchema.optional(),
    keyword: zod_1.z.string().optional(),
});
exports.MovementListPageSchema = (0, common_1.pageResult)(exports.MovementRowSchema);
