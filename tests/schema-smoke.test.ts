import { describe, expect, it } from 'vitest';
import type { ZodTypeAny } from 'zod';
import {
  ApiErrorSchema,
  AuditEventSchema,
  CreateApprovalRuleRequestSchema,
  CreateCategoryRequestSchema,
  CreateCustomerRequestSchema,
  CreateExchangeRequestSchema,
  CreateInvoiceRequestSchema,
  CreateOrderRequestSchema,
  CreatePaymentVoucherRequestSchema,
  CreatePriceRequestSchema,
  CreatePriceTierRequestSchema,
  CreatePurchaseOrderRequestSchema,
  CreateQuotationRequestSchema,
  CreateReceiptVoucherRequestSchema,
  CreateRmaRequestSchema,
  CreateShipmentRequestSchema,
  CreateSkuRequestSchema,
  CreateSpuRequestSchema,
  CreateStocktakeRequestSchema,
  CreateSupplierRequestSchema,
  CreateTransferRequestSchema,
  CreateVoucherRequestSchema,
  CreateWarehouseRequestSchema,
  ERROR_CODE_HTTP_STATUS,
  ErrorCodeSchema,
  GoodsReceiptSchema,
  ImportResultSchema,
  LoginRequestSchema,
  MoneySchema,
  OverviewSummarySchema,
  PageQueryParamsSchema,
  InventoryLotSchema,
  PermissionKeySchema,
  ShelfPositionSchema,
  UpdateLotRequestSchema,
} from '../src/index';

/**
 * Schema 冒烟测试：每个业务域至少一条合法 + 一条非法用例。
 * 目的不是穷举校验规则，而是守住契约真源的底线——schema 改坏
 * （必填误删、枚举写错、superRefine 失效）时本仓 CI 先红，
 * 不等消费方集成时才发现。
 */
const ID = '00000000-0000-4000-8000-000000000101';
const ID2 = '00000000-0000-4000-8000-000000000102';
const money = (amount: number) => ({ amount, currency: 'CNY' });

const cases: Array<{ domain: string; schema: ZodTypeAny; valid: unknown; invalid: unknown }> = [
  { domain: 'common', schema: MoneySchema, valid: money(19900), invalid: money(-1) },
  { domain: 'iam', schema: LoginRequestSchema, valid: { username: 'admin', password: 'demo1234' }, invalid: { username: '', password: 'x' } },
  { domain: 'permission', schema: PermissionKeySchema, valid: 'sales.orders:edit', invalid: 'sales.orders:delete' },
  { domain: 'product', schema: CreateSpuRequestSchema, valid: { name: '测试商品A', categoryCode: 'CAT001' }, invalid: { name: '', categoryCode: 'CAT001' } },
  { domain: 'product', schema: CreateSkuRequestSchema, valid: { spuId: ID, code: 'SKU-001', spec: '标准版', unit: '件' }, invalid: { spuId: 'not-uuid', code: 'SKU-001', spec: '标准版', unit: '件' } },
  { domain: 'product', schema: CreatePriceRequestSchema, valid: { skuId: ID, price: money(20900) }, invalid: { skuId: ID, price: money(0) } },
  { domain: 'category', schema: CreateCategoryRequestSchema, valid: { code: 'CAT001', name: '测试分类' }, invalid: { code: '', name: '测试分类' } },
  { domain: 'warehouse', schema: CreateWarehouseRequestSchema, valid: { code: 'WH001', name: '主仓' }, invalid: { code: 'WH001' } },
  { domain: 'inventory', schema: UpdateLotRequestSchema, valid: { expiryDate: '2026-12-28' }, invalid: { expiryDate: '2026/12/28' } },
  { domain: 'inventory', schema: UpdateLotRequestSchema, valid: { shelfPosition: { aisle: 2, bay: 5, level: 3 } }, invalid: {} },
  { domain: 'inventory', schema: ShelfPositionSchema, valid: { aisle: 1, bay: 1, level: 1 }, invalid: { aisle: 0, bay: 1, level: 1 } },
  {
    domain: 'inventory',
    schema: InventoryLotSchema,
    valid: { id: ID, tenantId: ID2, skuId: ID, batchCode: 'PO-1', location: 'WH001', availableQty: 10, reservedQty: 2, totalQty: 12, expiryDate: null, shelfPosition: { aisle: 2, bay: 5, level: 3 } },
    invalid: { id: ID, tenantId: ID2, skuId: ID, batchCode: 'PO-1', location: 'WH001', availableQty: 10, reservedQty: 2, totalQty: 12, expiryDate: null, shelfPosition: { aisle: 2, bay: -1, level: 3 } },
  },
  { domain: 'sales', schema: CreateOrderRequestSchema, valid: { lines: [{ skuId: ID, quantity: 2 }] }, invalid: { lines: [] } },
  { domain: 'quotation', schema: CreateQuotationRequestSchema, valid: { lines: [{ skuId: ID, quantity: 1 }] }, invalid: { lines: [{ skuId: ID, quantity: 0 }] } },
  { domain: 'purchase', schema: CreateSupplierRequestSchema, valid: { code: 'SUP-1', name: '测试供应商' }, invalid: { code: 'SUP-1', name: '测试供应商', rating: 9 } },
  { domain: 'purchase', schema: CreatePurchaseOrderRequestSchema, valid: { supplierId: ID, lines: [{ skuId: ID2, quantity: 10 }] }, invalid: { supplierId: ID, lines: [] } },
  {
    domain: 'purchase-receipt',
    schema: GoodsReceiptSchema,
    valid: { id: ID, tenantId: ID2, receiptNo: 'GRN-1', purchaseOrderId: ID, orderNo: 'PO-1', lines: [], receivedAt: '2026-12-13T00:00:00.000Z', createdAt: '2026-12-13T00:00:00.000Z' },
    invalid: { id: ID, receiptNo: 'GRN-1' },
  },
  { domain: 'customer', schema: CreateCustomerRequestSchema, valid: { code: 'CUST-1', name: '华东贸易有限公司' }, invalid: { code: '', name: '华东贸易有限公司' } },
  { domain: 'rma', schema: CreateRmaRequestSchema, valid: { orderId: ID, skuId: ID2, quantity: 1, reason: '破损' }, invalid: { orderId: ID, skuId: ID2, quantity: 1, reason: '' } },
  { domain: 'shipment', schema: CreateShipmentRequestSchema, valid: { orderId: ID }, invalid: {} },
  { domain: 'invoice', schema: CreateInvoiceRequestSchema, valid: { orderId: ID, amount: money(20900) }, invalid: { orderId: ID, amount: money(0) } },
  { domain: 'receipt-voucher', schema: CreateReceiptVoucherRequestSchema, valid: { orderId: ID, amount: money(20900), method: 'bank' }, invalid: { amount: money(20900), method: 'bank' } },
  { domain: 'payment-voucher', schema: CreatePaymentVoucherRequestSchema, valid: { supplierId: ID, amount: money(50000), method: 'bank' }, invalid: { amount: money(50000), method: 'bank' } },
  { domain: 'transfer', schema: CreateTransferRequestSchema, valid: { skuId: ID, fromLocation: 'WH001', toLocation: 'WH002', quantity: 5 }, invalid: { skuId: ID, fromLocation: '', toLocation: 'WH002', quantity: 5 } },
  { domain: 'stocktake', schema: CreateStocktakeRequestSchema, valid: { lotId: ID, countedQty: 0 }, invalid: { lotId: ID, countedQty: -1 } },
  {
    domain: 'dashboard',
    schema: OverviewSummarySchema,
    valid: { salesAmount: 100, orderCount: 1, fulfilledCount: 1, availableStock: 10, reservedStock: 2, warningCount: 0, statusDist: [], trend7: [], trend30: [], ranking: [], lowStock: [], firstSku: null, receivableAgingTotal: 227300, agingCustomerCount: 3, expiringLotCount: 1, expiredLotCount: 0, autoVouchersThisMonth: 11 },
    invalid: { salesAmount: -100, orderCount: 1, fulfilledCount: 1, availableStock: 10, reservedStock: 2, warningCount: 0, statusDist: [], trend7: [], trend30: [], ranking: [], lowStock: [], firstSku: null },
  },
  {
    domain: 'audit',
    schema: AuditEventSchema,
    valid: { id: ID, tenantId: ID2, actorId: 'admin', action: 'POST /customers', targetType: 'customers', targetId: null, payload: { detail: '{}' }, createdAt: '2026-12-13T00:00:00.000Z' },
    invalid: { id: ID, actorId: 'admin' },
  },
  { domain: 'approval-rule', schema: CreateApprovalRuleRequestSchema, valid: { docType: 'purchase_order', thresholdAmount: money(1000000), enabled: true }, invalid: { docType: 'receipt_voucher', thresholdAmount: money(1000000), enabled: true } },
  { domain: 'exchange', schema: CreateExchangeRequestSchema, valid: { orderId: ID, returnSkuId: ID2, returnQty: 1, exchangeSkuId: ID, exchangeQty: 1 }, invalid: { orderId: ID, returnSkuId: ID2, returnQty: 0, exchangeSkuId: ID, exchangeQty: 1 } },
  { domain: 'import', schema: ImportResultSchema, valid: { created: 3, skipped: [], errors: [] }, invalid: { created: -1, skipped: [], errors: [] } },
  {
    domain: 'accounting',
    schema: CreateVoucherRequestSchema,
    valid: { summary: '手工凭证', lines: [{ accountCode: '6602', debit: money(10000), credit: money(0) }, { accountCode: '1002', debit: money(0), credit: money(10000) }] },
    invalid: { summary: '借贷不平衡', lines: [{ accountCode: '6602', debit: money(10000), credit: money(0) }, { accountCode: '1002', debit: money(0), credit: money(9000) }] },
  },
  { domain: 'price-tier', schema: CreatePriceTierRequestSchema, valid: { skuId: ID, minQty: 10, price: money(18000) }, invalid: { skuId: ID, minQty: 0, price: money(18000) } },
];

describe('schema 冒烟（每域合法/非法各一条）', () => {
  for (const c of cases) {
    it(`${c.domain} 合法输入通过`, () => {
      const r = c.schema.safeParse(c.valid);
      expect(r.success, JSON.stringify(r.success ? '' : r.error.issues)).toBe(true);
    });
    it(`${c.domain} 非法输入被拒`, () => {
      expect(c.schema.safeParse(c.invalid).success).toBe(false);
    });
  }
});

describe('common 基础契约', () => {
  it('PageQueryParams 字符串 coerce 且有上限', () => {
    expect(PageQueryParamsSchema.parse({ page: '2', pageSize: '50' })).toMatchObject({ page: 2, pageSize: 50 });
    expect(PageQueryParamsSchema.safeParse({ pageSize: '201' }).success).toBe(false);
  });

  it('错误码真源：实际在抛的码都在枚举里，旧 UNAUTHENTICATED 已退役', () => {
    for (const code of ['UNAUTHORIZED', 'FORBIDDEN', 'CREDIT_LIMIT_EXCEEDED', 'INSUFFICIENT_BALANCE', 'INSUFFICIENT_STOCK']) {
      expect(ErrorCodeSchema.safeParse(code).success, code).toBe(true);
    }
    expect(ErrorCodeSchema.safeParse('UNAUTHENTICATED').success).toBe(false);
  });

  it('每个错误码都有默认 HTTP 状态，FORBIDDEN 恒 403', () => {
    for (const code of ErrorCodeSchema.options) {
      expect(ERROR_CODE_HTTP_STATUS[code], code).toBeGreaterThanOrEqual(400);
    }
    expect(ERROR_CODE_HTTP_STATUS.FORBIDDEN).toBe(403);
    expect(ERROR_CODE_HTTP_STATUS.UNAUTHORIZED).toBe(401);
  });

  it('ApiError 形状：code 必须来自枚举', () => {
    expect(ApiErrorSchema.safeParse({ code: 'NOT_FOUND', message: '不存在', traceId: 't-1' }).success).toBe(true);
    expect(ApiErrorSchema.safeParse({ code: 'WHATEVER', message: 'x' }).success).toBe(false);
  });
});
