import { z } from 'zod';
export declare const IdSchema: z.ZodString;
export type Id = z.infer<typeof IdSchema>;
/** 金额以最小货币单位（分）表示，禁止浮点数 */
export declare const MoneySchema: z.ZodObject<{
    amount: z.ZodNumber;
    currency: z.ZodString;
}, "strip", z.ZodTypeAny, {
    amount: number;
    currency: string;
}, {
    amount: number;
    currency: string;
}>;
export type Money = z.infer<typeof MoneySchema>;
export declare const PageQuerySchema: z.ZodObject<{
    page: z.ZodDefault<z.ZodNumber>;
    pageSize: z.ZodDefault<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    page: number;
    pageSize: number;
}, {
    page?: number | undefined;
    pageSize?: number | undefined;
}>;
export type PageQuery = z.infer<typeof PageQuerySchema>;
/** 供 @Query 使用：query 到 Nest 时是字符串，普通 z.number() 会拒收 */
export declare const PageQueryParamsSchema: z.ZodObject<{
    page: z.ZodDefault<z.ZodNumber>;
    pageSize: z.ZodDefault<z.ZodNumber>;
    /** 列表搜索关键字（按各接口约定的字段子串匹配，如客户编码/名称/电话） */
    search: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    page: number;
    pageSize: number;
    search?: string | undefined;
}, {
    page?: number | undefined;
    pageSize?: number | undefined;
    search?: string | undefined;
}>;
export type PageQueryParams = z.infer<typeof PageQueryParamsSchema>;
export declare const pageResult: <T extends z.ZodTypeAny>(item: T) => z.ZodObject<{
    items: z.ZodArray<T, "many">;
    total: z.ZodNumber;
    page: z.ZodNumber;
    pageSize: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    page: number;
    pageSize: number;
    items: T["_output"][];
    total: number;
}, {
    page: number;
    pageSize: number;
    items: T["_input"][];
    total: number;
}>;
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
export declare const ErrorCodeSchema: z.ZodEnum<["VALIDATION_FAILED", "UNAUTHORIZED", "FORBIDDEN", "NOT_FOUND", "CONFLICT", "INSUFFICIENT_STOCK", "INSUFFICIENT_BALANCE", "CREDIT_LIMIT_EXCEEDED", "INVALID_STATE", "QUOTATION_EXPIRED", "RETURN_QUANTITY_EXCEEDED", "DOCUMENT_NOT_CANCELLABLE", "STOCKTAKE_STALE", "VOUCHER_NOT_REVERSIBLE", "ALLOCATION_PARTY_MISMATCH", "INVOICE_AMOUNT_EXCEEDED", "RECEIPT_NOT_VOIDABLE", "INTERNAL"]>;
export type ErrorCode = z.infer<typeof ErrorCodeSchema>;
/**
 * 错误码 → 默认 HTTP 状态。抛错处可显式覆盖（如 INVALID_STATE 表示状态冲突时用 409、
 * NOT_FOUND 表示引用对象不合法时用 400），但 FORBIDDEN 不许覆盖，恒为 403。
 */
export declare const ERROR_CODE_HTTP_STATUS: Record<ErrorCode, number>;
export declare const ApiErrorSchema: z.ZodObject<{
    code: z.ZodEnum<["VALIDATION_FAILED", "UNAUTHORIZED", "FORBIDDEN", "NOT_FOUND", "CONFLICT", "INSUFFICIENT_STOCK", "INSUFFICIENT_BALANCE", "CREDIT_LIMIT_EXCEEDED", "INVALID_STATE", "QUOTATION_EXPIRED", "RETURN_QUANTITY_EXCEEDED", "DOCUMENT_NOT_CANCELLABLE", "STOCKTAKE_STALE", "VOUCHER_NOT_REVERSIBLE", "ALLOCATION_PARTY_MISMATCH", "INVOICE_AMOUNT_EXCEEDED", "RECEIPT_NOT_VOIDABLE", "INTERNAL"]>;
    message: z.ZodString;
    traceId: z.ZodOptional<z.ZodString>;
    details: z.ZodOptional<z.ZodUnknown>;
}, "strip", z.ZodTypeAny, {
    code: "VALIDATION_FAILED" | "UNAUTHORIZED" | "FORBIDDEN" | "NOT_FOUND" | "CONFLICT" | "INSUFFICIENT_STOCK" | "INSUFFICIENT_BALANCE" | "CREDIT_LIMIT_EXCEEDED" | "INVALID_STATE" | "QUOTATION_EXPIRED" | "RETURN_QUANTITY_EXCEEDED" | "DOCUMENT_NOT_CANCELLABLE" | "STOCKTAKE_STALE" | "VOUCHER_NOT_REVERSIBLE" | "ALLOCATION_PARTY_MISMATCH" | "INVOICE_AMOUNT_EXCEEDED" | "RECEIPT_NOT_VOIDABLE" | "INTERNAL";
    message: string;
    traceId?: string | undefined;
    details?: unknown;
}, {
    code: "VALIDATION_FAILED" | "UNAUTHORIZED" | "FORBIDDEN" | "NOT_FOUND" | "CONFLICT" | "INSUFFICIENT_STOCK" | "INSUFFICIENT_BALANCE" | "CREDIT_LIMIT_EXCEEDED" | "INVALID_STATE" | "QUOTATION_EXPIRED" | "RETURN_QUANTITY_EXCEEDED" | "DOCUMENT_NOT_CANCELLABLE" | "STOCKTAKE_STALE" | "VOUCHER_NOT_REVERSIBLE" | "ALLOCATION_PARTY_MISMATCH" | "INVOICE_AMOUNT_EXCEEDED" | "RECEIPT_NOT_VOIDABLE" | "INTERNAL";
    message: string;
    traceId?: string | undefined;
    details?: unknown;
}>;
export type ApiError = z.infer<typeof ApiErrorSchema>;
