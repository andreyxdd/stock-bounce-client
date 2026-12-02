import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import TextField from '@mui/material/TextField';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { FormEvent, useEffect, useMemo, useState } from 'react';
import { IBounceCandidate, IBounceRow } from '../../../types';

type Props = {
  rows: Array<IBounceRow | IBounceCandidate>;
  label: string;
  showQualifies?: boolean;
};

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
  { field: 'id', headerName: 'Rank', width: 70 },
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
    const candidate = row as IBounceCandidate;
    if (candidate.qualifies) {
      return <Chip label="Qualified" color="success" size="small" />;
    }
    return (
      <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
        {(candidate.failed_checks || []).map((check) => (
          <Chip
            key={check}
            label={check}
            color="warning"
            variant="outlined"
            size="small"
          />
        ))}
      </Box>
    );
  },
};

const baseColumns = buildColumns();
const allStocksColumns = [...baseColumns, qualifiesColumn];

const TickerSearchForm = ({
  onApply,
}: {
  onApply: (query: string) => void;
}) => {
  const [searchDraft, setSearchDraft] = useState('');

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onApply(searchDraft);
  };

  const handleClear = () => {
    setSearchDraft('');
    onApply('');
  };

  return (
    <Box
      component="form"
      onSubmit={handleSubmit}
      sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}
    >
      <TextField
        size="small"
        label="Search ticker"
        value={searchDraft}
        onChange={(event) => setSearchDraft(event.target.value)}
      />
      <Button type="submit" variant="contained" size="small">
        Search
      </Button>
      <Button
        type="button"
        variant="outlined"
        size="small"
        onClick={handleClear}
      >
        Clear
      </Button>
    </Box>
  );
};

const Table = ({ rows, label, showQualifies = false }: Props) => {
  const [appliedQuery, setAppliedQuery] = useState('');
  const [page, setPage] = useState(0);

  useEffect(() => {
    setPage(0);
  }, [rows, showQualifies]);

  const visibleRows = useMemo(() => {
    const q = appliedQuery.trim().toUpperCase();
    if (!q) return rows;
    return rows.filter((row) => row.ticker.toUpperCase().includes(q));
  }, [rows, appliedQuery]);

  const maxPage = Math.max(0, Math.ceil(visibleRows.length / 10) - 1);
  const safePage = Math.min(page, maxPage);
  const trimmedQuery = appliedQuery.trim();
  const hasNoMatches = Boolean(trimmedQuery && visibleRows.length === 0);

  const handleApplyQuery = (query: string) => {
    setAppliedQuery(query);
    setPage(0);
  };

  return (
    <Box>
      <TickerSearchForm onApply={handleApplyQuery} />
      {hasNoMatches ? (
        <Alert severity="info" role="status" sx={{ mb: 1.5 }}>
          No matching tickers for &quot;{trimmedQuery}&quot;.
        </Alert>
      ) : (
        <div
          className="table-scroll"
          role="region"
          aria-label={`${label} table, scrollable`}
          // Keyboard focus lets users scroll wide data tables.
          // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
          tabIndex={0}
        >
          <DataGrid
            aria-label={
              showQualifies ? `${label} all stocks` : `${label} top 20`
            }
            rows={visibleRows}
            columns={showQualifies ? allStocksColumns : baseColumns}
            getRowId={(row) => row.ticker}
            page={safePage}
            onPageChange={setPage}
            pageSize={10}
            rowsPerPageOptions={[10]}
            autoHeight
            disableVirtualization
            disableSelectionOnClick
            density="compact"
          />
        </div>
      )}
    </Box>
  );
};

Table.defaultProps = {
  showQualifies: false,
};

export default Table;
