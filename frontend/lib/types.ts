export type ItemMaster = {
	ITEM_CODE: string;
	ITEM_NAME: string;
	UNIT: string;
	QTY_ONHAND: number;
	QTY_MIN: number;
	LOCATION: string;
};

export type ReqHeader = {
	REQ_NO: string;
	REQ_DATE: string;
	REQ_BY: string;
	DEPT: string;
	STATUS: string;
	APPROVED_BY: string;
	ITEM_COUNT: number;
};

export type Dashboard = {
  todayReq: number;
  pendingReq: number;
  lowStock: number;
  recentReq: ReqHeader[];
};

export type Vendor = {
  VENDOR_CODE: string;
  VENDOR_NAME: string;
  CONTACT: string;
  PHONE: string;
  EMAIL: string;
  ADDRESS: string;
};

export type POHeader = {
  PO_NO: string;
  PO_DATE: string;
  VENDOR_CODE: string;
  VENDOR_NAME: string;
  STATUS: string;
  TOTAL_AMT: number;
  REMARK: string;
  ITEM_COUNT: number;
};

export type PODetail = {
  LINE_NO: number;
  ITEM_CODE: string;
  ITEM_NAME: string;
  UNIT: string;
  QTY_ORDER: number;
  UNIT_PRICE: number;
  QTY_RECEIVE: number;
};

export type StockAlert = {
  ALERT_ID: number;
  ITEM_CODE: string;
  ITEM_NAME: string;
  QTY_ONHAND: number;
  QTY_MIN: number;
  ALERT_DATE: string;
};