export interface IVoucherType {
  VoucherTypeId: number;
  VoucherName: string;
  // Add other properties if they exist in your API response
}

export interface IVoucherSeries {
  voucherSeriesId: number;
  voucherSeriesName: string;
  // Add other properties if they exist in your API response
}

export enum AcctType {
  Debit = 1,
  Credit = 2,
}

export interface IVoucherDetail {
  ledgerName: string;
  acctType: AcctType;
  amount: number;
  shNarration: string;
  // Add other properties if they exist in your API response
}

export interface IAccountingTransaction {
  voucherId: number;
  voucherDate: string;
  voucherNo: string;
  newAmount: number;
  voucherType: number; // This will be VoucherTypeId
  VoucherTypeId?: number; // Sometimes it comes as VoucherTypeId
  // Add other properties if they exist in your API response
}
