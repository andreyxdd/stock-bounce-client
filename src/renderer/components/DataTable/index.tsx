import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';
import { ReactNode } from 'react';
import { ICoverage, Universe } from '../../../types';
import useBounce from '../../hooks/useBounce';
import useStore from '../../hooks/useStore';
import UniverseTabs from '../UniverseTabs';
import Table from './Table';

const labels: Record<Universe, string> = {
  whole_market: 'Whole Market',
  macd_history: 'MACD History',
};

const getUnseededLabel = (count: number | null) => {
  if (count === null)
    return 'Unseeded exclusions: unknown for this legacy snapshot.';
  if (count > 0)
    return `${count} tickers excluded because all-time-high seeding is incomplete.`;
  return 'No unseeded exclusions.';
};

const Coverage = ({ coverage }: { coverage: ICoverage }) => {
  const membershipEstimated =
    coverage.status === 'degraded' &&
    (coverage.exclusions_count === 0 ||
      /^(partial|unavailable)_/.test(coverage.universe_provenance));
  const notes = [
    membershipEstimated && 'Reconstructed membership may be incomplete.',
    coverage.exclusions_count > 0 &&
      `${coverage.exclusions_count} tickers excluded for missing history. This list may be incomplete.`,
  ].filter(Boolean);
  const coverageLabel = notes.length
    ? notes.join(' ')
    : 'Exact historical coverage.';

  return (
    <Alert
      severity={coverage.status === 'degraded' ? 'warning' : 'info'}
      role="note"
      aria-label={`${coverage.status} coverage details`}
      sx={{ mb: 2 }}
    >
      <strong>{coverageLabel}</strong>
      <Box component="span" sx={{ display: 'block', mt: 0.5, fontSize: 12 }}>
        Provenance: {coverage.universe_provenance}
      </Box>
      <Box component="span" sx={{ display: 'block', fontSize: 12 }}>
        {coverage.exclusions_count} exclusions.
      </Box>
      <Box component="span" sx={{ display: 'block', fontSize: 12 }}>
        {getUnseededLabel(coverage.unseeded_count)}
      </Box>
    </Alert>
  );
};

function DataTable() {
  const activeUniverse = useStore((state) => state.activeUniverse);
  const { data, isLoading, isError, error, isSuccess, hasValidInputs } =
    useBounce();
  let announcement = '';
  if (isLoading) announcement = 'Loading Whole Market and MACD History results';
  else if (isError) announcement = `Results error: ${error?.code}`;
  else if (isSuccess)
    announcement = 'Whole Market and MACD History results loaded';

  let content: ReactNode = null;
  if (hasValidInputs) {
    if (isLoading) {
      content = (
        <Alert
          severity="info"
          role="status"
          aria-label="Loading Whole Market and MACD History results"
        >
          <Skeleton
            variant="rectangular"
            width={160}
            height={5}
            sx={{ mb: 2 }}
          />
          Loading both top-20 lists…
        </Alert>
      );
    } else if (isError) {
      content = (
        <Alert severity="error" role="alert">
          <strong>{error?.code}</strong>
          <Typography component="p" sx={{ m: 0, mt: 1 }}>
            {error?.message}
          </Typography>
        </Alert>
      );
    } else if (data) {
      content = (Object.keys(labels) as Universe[]).map((universe) => {
        const isActive = activeUniverse === universe;
        const universeData = data[universe];

        return (
          <Box
            key={universe}
            id={`${universe}-panel`}
            role="tabpanel"
            aria-labelledby={`${universe}-tab`}
            hidden={!isActive}
            tabIndex={isActive ? 0 : -1}
          >
            <Box
              sx={{
                display: 'flex',
                alignItems: 'baseline',
                justifyContent: 'space-between',
                mb: 1.5,
                gap: 2,
              }}
            >
              <Typography
                variant="h6"
                component="h2"
                sx={{ m: 0, fontSize: 18 }}
              >
                {labels[universe]}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {data.date} · {data.lookback}-session lookback
              </Typography>
            </Box>
            <Coverage coverage={universeData.coverage} />
            {isActive && universeData.rows.length > 0 ? (
              <Table data={universeData} label={labels[universe]} />
            ) : null}
            {isActive && universeData.rows.length === 0 ? (
              <Alert severity="info" role="status">
                No {labels[universe]} stocks qualified for this session and
                lookback. Try another supported combination.
              </Alert>
            ) : null}
          </Box>
        );
      });
    }
  }

  return (
    <Box
      component="section"
      className="results-section"
      aria-label="All-time-high bounce results"
    >
      <Box className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </Box>
      <UniverseTabs />
      {content}
    </Box>
  );
}

export default DataTable;
