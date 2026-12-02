export interface IBounceRequest {
  date: string;
  lookback: number;
  ath_threshold_pct?: number;
  q?: string;
}

export interface ISessionsRequest {
  cursor?: string;
  limit?: number;
}

export interface ISession {
  epoch: number;
  date_string: string;
  max_lookback: number;
}

export interface ISessionPage {
  items: ISession[];
  next_cursor: string | null;
}

export type Universe = 'whole_market' | 'macd_history';

export type BounceFailedCheck =
  | 'lookback_negative'
  | 'open_close_positive'
  | 'ath_broken'
  | 'missing_history';

export interface IBounceRow {
  id: number;
  ticker: string;
  open: number;
  high: number;
  close: number;
  volume: number;
  open_close_change_pct: number;
  lookback_change_pct: number;
  previous_all_time_high: number;
  ath_distance_pct?: number | null;
}

export interface IBounceCandidate {
  id?: number;
  ticker: string;
  rank?: number | null;
  open: number | null;
  high: number | null;
  close: number | null;
  volume: number | null;
  open_close_change_pct: number | null;
  lookback_change_pct: number | null;
  previous_all_time_high: number | null;
  ath_distance_pct?: number | null;
  qualifies: boolean;
  failed_checks: BounceFailedCheck[];
}

export interface ICoverage {
  status: 'exact' | 'degraded';
  universe_provenance: string;
  exclusions_count: number;
  unseeded_count: number | null;
}

export interface IBounceUniverse {
  rows: IBounceRow[];
  candidates?: IBounceCandidate[];
  coverage: ICoverage;
}

export interface IBounceResults {
  schema_version: 2;
  market: 'US';
  date: string;
  lookback: number;
  ath_threshold_pct?: number;
  whole_market: IBounceUniverse;
  macd_history: IBounceUniverse;
}

export interface IApiError {
  code: string;
  message: string;
  details?: unknown;
}

export interface IpcSuccess<T> {
  ok: true;
  data: T;
}

export interface IpcFailure {
  ok: false;
  error: IApiError;
}

export type IpcResponse<T> = IpcSuccess<T> | IpcFailure;

export class StockBounceError extends Error {
  code: string;

  details?: unknown;

  constructor(error: IApiError) {
    super(error.message);
    this.name = 'StockBounceError';
    this.code = error.code;
    this.details = error.details;
  }
}

export const unwrapIpcResponse = <T>(response: IpcResponse<T>): T => {
  if (!response.ok) throw new StockBounceError(response.error);
  return response.data;
};
