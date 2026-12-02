import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import { GridColDef } from '@mui/x-data-grid';
import { BounceFailedCheck, IBounceCandidate } from '../../../types';

const FAILED_CHECK_LABELS: Record<BounceFailedCheck, string> = {
  lookback_negative: 'Lookback not negative',
  open_close_positive: 'Close ≤ open',
  ath_broken: 'Below ATH threshold',
  missing_history: 'Missing price history',
};

const isBounceCandidate = (row: unknown): row is IBounceCandidate =>
  typeof row === 'object' && row !== null && 'qualifies' in row;

const formatPrice = (value: unknown) => {
  if (value === null || value === undefined || Number.isNaN(Number(value)))
    return '—';
  return Number(Number(value).toPrecision(6)).toLocaleString('en-US');
};

const formatVolume = (value: unknown) => {
  if (value === null || value === undefined || Number.isNaN(Number(value)))
    return '—';
  return Number(value).toLocaleString('en-US');
};

const formatPercentage = (value: unknown) => {
  if (value === null || value === undefined || Number.isNaN(Number(value)))
    return '—';
  const num = Number(value);
  let sign = '';
  if (num > 0) sign = '+';
  if (num < 0) sign = '−';
  return `${sign}${Math.abs(num).toFixed(2)}%`;
};

const buildColumns = (): GridColDef[] => [
  { field: 'rank', headerName: 'Rank', width: 70 },
  {
    field: 'ticker',
    headerName: 'Ticker',
    width: 90,
    renderCell: ({ value }) => (
      <a
        className="ticker-link"
        href={`https://finance.yahoo.com/quote/${encodeURIComponent(
          String(value)
        )}`}
        target="_blank"
        rel="noreferrer"
        aria-label={`${value} on Yahoo Finance (opens in a new window)`}
      >
        {value}
      </a>
    ),
  },
  {
    field: 'open',
    headerName: 'T open',
    width: 90,
    valueFormatter: ({ value }) => formatPrice(value),
  },
  {
    field: 'high',
    headerName: 'T high',
    width: 90,
    valueFormatter: ({ value }) => formatPrice(value),
  },
  {
    field: 'close',
    headerName: 'T close',
    width: 90,
    valueFormatter: ({ value }) => formatPrice(value),
  },
  {
    field: 'volume',
    headerName: 'Volume',
    width: 110,
    valueFormatter: ({ value }) => formatVolume(value),
  },
  {
    field: 'open_close_change_pct',
    headerName: 'Open-close change',
    width: 150,
    cellClassName: 'positive-change',
    valueFormatter: ({ value }) => formatPercentage(value),
  },
  {
    field: 'lookback_change_pct',
    headerName: 'Lookback change',
    width: 140,
    cellClassName: 'negative-change',
    valueFormatter: ({ value }) => formatPercentage(value),
  },
  {
    field: 'previous_all_time_high',
    headerName: 'Previous all-time high',
    width: 170,
    valueFormatter: ({ value }) => formatPrice(value),
  },
  {
    field: 'ath_distance_pct',
    headerName: 'ATH distance',
    width: 125,
    cellClassName: ({ value }) => {
      if (value === null || value === undefined || Number.isNaN(Number(value)))
        return '';
      return Number(value) > 0 ? 'positive-change' : 'near-ath-change';
    },
    valueFormatter: ({ value }) => formatPercentage(value),
  },
];

const qualifiesColumn: GridColDef = {
  field: 'qualifies',
  headerName: 'Qualifies',
  width: 240,
  sortable: false,
  renderCell: ({ row }) => {
    if (!isBounceCandidate(row)) return null;
    if (row.qualifies) {
      return <Chip label="Qualified" color="success" size="small" />;
    }
    return (
      <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
        {(row.failed_checks || []).map((check) => (
          <Chip
            key={check}
            label={FAILED_CHECK_LABELS[check] ?? check}
            color="warning"
            variant="outlined"
            size="small"
          />
        ))}
      </Box>
    );
  },
};

export const baseColumns = buildColumns();
export const allStocksColumns = [...baseColumns, qualifiesColumn];
