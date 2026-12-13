"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ApiErrorSchema = exports.ERROR_CODE_HTTP_STATUS = exports.ErrorCodeSchema = exports.pageResult = exports.PageQueryParamsSchema = exports.PageQuerySchema = exports.MoneySchema = exports.IdSchema = void 0;
const zod_1 = require("zod");
exports.IdSchema = zod_1.z.string().uuid();
/** 金额以最小货币单位（分）表示，禁止浮点数 */
exports.MoneySchema = zod_1.z.object({
    amount: zod_1.z.number().int().nonnegative(),
    currency: zod_1.z.string().length(3),
});
exports.PageQuerySchema = zod_1.z.object({
    page: zod_1.z.number().int().positive().default(1),
    pageSize: zod_1.z.number().int().positive().max(200).default(20),
});
/** 供 @Query 使用：query 到 Nest 时是字符串，普通 z.number() 会拒收 */
exports.PageQueryParamsSchema = zod_1.z.object({
    page: zod_1.z.coerce.number().int().positive().default(1),
    pageSize: zod_1.z.coerce.number().int().positive().max(200).default(20),
    /** 列表搜索关键字（按各接口约定的字段子串匹配，如客户编码/名称/电话） */
    search: zod_1.z.string().max(128).optional(),
});
const pageResult = (item) => zod_1.z.object({
    items: zod_1.z.array(item),
    total: zod_1.z.number().int().nonnegative(),
    page: zod_1.z.number().int().positive(),
    pageSize: zod_1.z.number().int().positive(),
});
exports.pageResult = pageResult;
/**
 * 错误码唯一真源：三端与 api 的 DomainErrorCode 都以此为准，不再各写一份。
 * - VALIDATION_FAILED：请求校验失败（ZodValidationPipe）
 * - UNAUTHORIZED：未登录 / 登录凭证无效（401）
 * - FORBIDDEN：已登录但无权限（恒 403，登录失败不算 FORBIDDEN）
 * - INSUFFICIENT_BALANCE / CREDIT_LIMIT_EXCEEDED：余额 / 信用额度不足
 * - 流程整改批（Wave 0）新增的业务冲突码（默认均 409，抛错逻辑见后续波次）：
 *   QUOTATION_EXPIRED 报价已过期不可转单；RETURN_QUANTITY_EXCEEDED 退货数量超可退量；
 *   DOCUMENT_NOT_CANCELLABLE 单据当前状态不可取消；STOCKTAKE_STALE 盘点单已过期/数据已变动；
 *   VOUCHER_NOT_REVERSIBLE 凭证不可红冲；ALLOCATION_PARTY_MISMATCH 核销对象与单据往来方不一致；
 *   INVOICE_AMOUNT_EXCEEDED 开票金额超可开票额；RECEIPT_NOT_VOIDABLE 入库单不可作废
 * - INTERNAL：服务端内部错误兜底
 */
exports.ErrorCodeSchema = zod_1.z.enum([
    'VALIDATION_FAILED',
    'UNAUTHORIZED',
    'FORBIDDEN',
    'NOT_FOUND',
    'CONFLICT',
    'INSUFFICIENT_STOCK',
    'INSUFFICIENT_BALANCE',
    'CREDIT_LIMIT_EXCEEDED',
    'INVALID_STATE',
    'QUOTATION_EXPIRED',
    'RETURN_QUANTITY_EXCEEDED',
    'DOCUMENT_NOT_CANCELLABLE',
    'STOCKTAKE_STALE',
    'VOUCHER_NOT_REVERSIBLE',
    'ALLOCATION_PARTY_MISMATCH',
    'INVOICE_AMOUNT_EXCEEDED',
    'RECEIPT_NOT_VOIDABLE',
    'INTERNAL',
]);
/**
 * 错误码 → 默认 HTTP 状态。抛错处可显式覆盖（如 INVALID_STATE 表示状态冲突时用 409、
 * NOT_FOUND 表示引用对象不合法时用 400），但 FORBIDDEN 不许覆盖，恒为 403。
 */
exports.ERROR_CODE_HTTP_STATUS = {
    VALIDATION_FAILED: 400,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    CONFLICT: 409,
    INSUFFICIENT_STOCK: 409,
    INSUFFICIENT_BALANCE: 409,
    CREDIT_LIMIT_EXCEEDED: 409,
    INVALID_STATE: 400,
    QUOTATION_EXPIRED: 409,
    RETURN_QUANTITY_EXCEEDED: 409,
    DOCUMENT_NOT_CANCELLABLE: 409,
    STOCKTAKE_STALE: 409,
    VOUCHER_NOT_REVERSIBLE: 409,
    ALLOCATION_PARTY_MISMATCH: 409,
    INVOICE_AMOUNT_EXCEEDED: 409,
    RECEIPT_NOT_VOIDABLE: 409,
    INTERNAL: 500,
};
exports.ApiErrorSchema = zod_1.z.object({
    code: exports.ErrorCodeSchema,
    message: zod_1.z.string(),
    traceId: zod_1.z.string().optional(),
    details: zod_1.z.unknown().optional(),
});
