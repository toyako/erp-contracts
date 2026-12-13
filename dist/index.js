"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", { value: true });
__exportStar(require("./schema/common"), exports);
__exportStar(require("./schema/iam"), exports);
__exportStar(require("./schema/permission"), exports);
__exportStar(require("./schema/product"), exports);
__exportStar(require("./schema/category"), exports);
__exportStar(require("./schema/price-tier"), exports);
__exportStar(require("./schema/warehouse"), exports);
__exportStar(require("./schema/inventory"), exports);
__exportStar(require("./schema/sales"), exports);
__exportStar(require("./schema/quotation"), exports);
__exportStar(require("./schema/purchase"), exports);
__exportStar(require("./schema/purchase-receipt"), exports);
__exportStar(require("./schema/customer"), exports);
__exportStar(require("./schema/rma"), exports);
__exportStar(require("./schema/shipment"), exports);
__exportStar(require("./schema/invoice"), exports);
__exportStar(require("./schema/receipt-voucher"), exports);
__exportStar(require("./schema/payment-voucher"), exports);
__exportStar(require("./schema/transfer"), exports);
__exportStar(require("./schema/stocktake"), exports);
__exportStar(require("./schema/dashboard"), exports);
__exportStar(require("./schema/audit"), exports);
__exportStar(require("./schema/approval-rule"), exports);
__exportStar(require("./schema/exchange"), exports);
__exportStar(require("./schema/import"), exports);
__exportStar(require("./schema/accounting"), exports);
