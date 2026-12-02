import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { ReactNode } from 'react';
import SkeletonLoader from 'tiny-skeleton-loader-react';
import { ICoverage, Universe } from '../../../types';
import useBounce from '../../hooks/useBounce';
import useStore from '../../hooks/useStore';
import Table from './Table';

const labels: Record<Universe, string> = {
  whole_market: 'Whole Market',
  macd_history: 'MACD History',
};

const Coverage = ({ coverage }: { coverage: ICoverage }) => {
  const skippedCount =
    coverage.exclusions_count +
    (coverage.unseeded_count && coverage.unseeded_count > 0
      ? coverage.unseeded_count
      : 0);

  let message = 'Complete market coverage for this session.';
  if (coverage.status === 'degraded') {
    if (skippedCount > 0) {
      const noun = skippedCount === 1 ? 'stock' : 'stocks';
      message = `${skippedCount} ${noun} skipped due to incomplete price history — results may be partial.`;
    } else {
      message =
        'Some historical stocks may be missing from this session — results may be partial.';
    }
  }

  return (
    <Alert
      severity={coverage.status === 'degraded' ? 'warning' : 'info'}
      role="note"
      aria-label={`${coverage.status} coverage details`}
      sx={{
        mb: 1.5,
        py: 0.5,
        alignItems: 'center',
        '& .MuiAlert-icon': { py: 0, mr: 1 },
        '& .MuiAlert-message': { py: 0, fontSize: 13, lineHeight: 1.4 },
      }}
    >
      {message}
    </Alert>
  );
};

function DataTable() {
  const activeUniverse = useStore((state) => state.activeUniverse);
  const selectedDate = useStore((state) => state.selectedDate);
  const lookback = useStore((state) => state.lookback);
  const {
    data,
    isLoading,
    isFetching,
    isError,
    error,
    isSuccess,
    hasValidInputs,
  } = useBounce();
  const isBusy = isLoading || isFetching;
  let announcement = '';
  if (isBusy) announcement = 'Loading Whole Market and MACD History results';
  else if (isError) announcement = `Results error: ${error?.code}`;
  else if (isSuccess)
    announcement = 'Whole Market and MACD History results loaded';

  let content: ReactNode = null;
  if (hasValidInputs) {
    if (isError) {
      content = (
        <Alert severity="error" role="alert">
          <strong>{error?.code}</strong>
          <Typography component="p" sx={{ m: 0, mt: 1 }}>
            {error?.message}
          </Typography>
        </Alert>
      );
    } else {
      content = (Object.keys(labels) as Universe[]).map((universe) => {
        const isActive = activeUniverse === universe;
        const universeData = data?.[universe];
        const rows = universeData?.rows ?? [];
        const candidates = universeData?.candidates;
        const hasAnyData =
          rows.length > 0 ||
          (Array.isArray(candidates) && candidates.length > 0);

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
                alignItems: 'center',
                justifyContent: 'space-between',
                mb: 1.5,
                gap: 2,
                flexWrap: 'wrap',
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
                {data?.date ?? selectedDate} · {data?.lookback ?? lookback}
                -session lookback
              </Typography>
            </Box>
            {isActive && isBusy ? (
              <div
                role="status"
                aria-label="Loading Whole Market and MACD History results"
                style={{ width: '100%', minHeight: 630, position: 'relative' }}
              >
                <SkeletonLoader
                  style={{
                    width: '100%',
                    minHeight: 630,
                    position: 'absolute',
                  }}
                />
              </div>
            ) : null}
            {isActive && !isBusy && universeData && hasAnyData ? (
              <Table
                rows={rows}
                candidates={candidates}
                label={labels[universe]}
                banner={
                  universeData.coverage ? (
                    <Coverage coverage={universeData.coverage} />
                  ) : null
                }
              />
            ) : null}
            {isActive && !isBusy && universeData && !hasAnyData ? (
              <>
                {universeData.coverage ? (
                  <Coverage coverage={universeData.coverage} />
                ) : null}
                <Alert severity="info" role="status">
                  No {labels[universe]} stocks qualified for this session and
                  lookback. Try another supported combination.
                </Alert>
              </>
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
      {content}
    </Box>
  );
}

export default DataTable;
