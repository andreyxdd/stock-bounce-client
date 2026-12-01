import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { IBounceUniverse } from '../../../types';

type Props = {
  data: IBounceUniverse;
  label: string;
};

const formatPrice = (value: number) =>
  Number(value.toPrecision(6)).toLocaleString('en-US');

const formatPercentage = (value: number) => {
  let sign = '';
  if (value > 0) sign = '+';
  if (value < 0) sign = '−';
  return `${sign}${Math.abs(value).toFixed(2)}%`;
};

const buildColumns = (): GridColDef[] => [
  { field: 'id', headerName: 'Rank', width: 70 },
  {
    field: 'ticker',
    headerName: 'Ticker',
    width: 90,
    renderCell: ({ value }) => (
      <a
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
    valueFormatter: ({ value }) => formatPrice(Number(value)),
  },
  {
    field: 'high',
    headerName: 'T high',
    width: 90,
    valueFormatter: ({ value }) => formatPrice(Number(value)),
  },
  {
    field: 'close',
    headerName: 'T close',
    width: 90,
    valueFormatter: ({ value }) => formatPrice(Number(value)),
  },
  {
    field: 'volume',
    headerName: 'Volume',
    width: 110,
    valueFormatter: ({ value }) => Number(value).toLocaleString('en-US'),
  },
  {
    field: 'open_close_change_pct',
    headerName: 'Open-close change',
    width: 150,
    cellClassName: 'positive-change',
    valueFormatter: ({ value }) => formatPercentage(Number(value)),
  },
  {
    field: 'lookback_change_pct',
    headerName: 'Lookback change',
    width: 140,
    cellClassName: 'negative-change',
    valueFormatter: ({ value }) => formatPercentage(Number(value)),
  },
  {
    field: 'previous_all_time_high',
    headerName: 'Previous all-time high',
    width: 170,
    valueFormatter: ({ value }) => formatPrice(Number(value)),
  },
];

const columns = buildColumns();

const Table = ({ data, label }: Props) => {
  const { rows } = data;

  return (
    <div
      className="table-scroll"
      role="region"
      aria-label={`${label} table, scrollable`}
      // Keyboard focus lets users scroll wide data tables.
      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
    >
      <DataGrid
        aria-label={`${label} top 20`}
        rows={rows}
        columns={columns}
        getRowId={(row) => row.ticker}
        autoHeight
        disableVirtualization
        hideFooter
        disableSelectionOnClick
        density="compact"
      />
    </div>
  );
};

export default Table;
