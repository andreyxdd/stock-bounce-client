import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import { DataGrid } from '@mui/x-data-grid';
import { FormEvent, useMemo, useState } from 'react';
import { IBounceCandidate, IBounceRow } from '../../../types';
import { allStocksColumns, baseColumns } from './columns';

type Props = {
  rows: IBounceRow[];
  candidates?: IBounceCandidate[];
  label: string;
  appliedQuery: string;
};

export const TickerSearchForm = ({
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
        inputProps={{ maxLength: 5 }}
        onChange={(event) => setSearchDraft(event.target.value.toUpperCase())}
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

const Table = ({ rows, candidates, label, appliedQuery }: Props) => {
  const [page, setPage] = useState(0);

  const trimmedQuery = appliedQuery.trim();
  const hasCandidates = Array.isArray(candidates) && candidates.length > 0;
  const isSearchingCandidates = Boolean(trimmedQuery && hasCandidates);

  const rankByTicker = useMemo(() => {
    const map = new Map<string, number>();
    rows.forEach((row, index) => {
      map.set(row.ticker, index + 1);
    });
    return map;
  }, [rows]);

  const visibleRows = useMemo(() => {
    if (!trimmedQuery) {
      return rows.map((row, index) => ({
        ...row,
        rank: index + 1,
      }));
    }

    const q = trimmedQuery.toUpperCase();
    if (hasCandidates && candidates) {
      return candidates
        .filter((candidate) => candidate.ticker.toUpperCase().includes(q))
        .map((candidate) => ({
          ...candidate,
          rank:
            typeof candidate.rank === 'number'
              ? candidate.rank
              : rankByTicker.get(candidate.ticker) ?? '—',
        }));
    }

    return rows
      .filter((row) => row.ticker.toUpperCase().includes(q))
      .map((row) => ({
        ...row,
        rank: rankByTicker.get(row.ticker) ?? '—',
      }));
  }, [rows, candidates, hasCandidates, trimmedQuery, rankByTicker]);

  const maxPage = Math.max(0, Math.ceil(visibleRows.length / 10) - 1);
  const safePage = Math.min(page, maxPage);
  const hasNoMatches = Boolean(trimmedQuery && visibleRows.length === 0);
  const hasNoQualified = !trimmedQuery && rows.length === 0;

  if (hasNoMatches) {
    return (
      <Alert severity="info" role="note" sx={{ mb: 1.5 }}>
        No matching tickers for &quot;{trimmedQuery}&quot;.
      </Alert>
    );
  }

  if (hasNoQualified) {
    return (
      <Alert severity="info" role="note" sx={{ mb: 1.5 }}>
        No {label} stocks qualified for this session and lookback. Try another
        supported combination.
      </Alert>
    );
  }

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
        aria-label={
          isSearchingCandidates ? `${label} search results` : `${label} top 20`
        }
        rows={visibleRows}
        columns={isSearchingCandidates ? allStocksColumns : baseColumns}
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
  );
};

Table.defaultProps = {
  candidates: undefined,
};

export default Table;
