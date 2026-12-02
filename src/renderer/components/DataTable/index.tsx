import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { ReactNode, useEffect, useState } from 'react';
import SkeletonLoader from 'tiny-skeleton-loader-react';
import { Universe } from '../../../types';
import useBounce from '../../hooks/useBounce';
import useStore from '../../hooks/useStore';
import CoverageBanner from './CoverageBanner';
import Table, { TickerSearchForm } from './Table';

const labels: Record<Universe, string> = {
  whole_market: 'Whole Market',
  macd_history: 'MACD History',
};

function DataTable() {
  const activeUniverse = useStore((state) => state.activeUniverse);
  const selectedDate = useStore((state) => state.selectedDate);
  const lookback = useStore((state) => state.lookback);
  const athThresholdPct = useStore((state) => state.athThresholdPct);
  const filterKey = `${selectedDate ?? ''}-${lookback}-${athThresholdPct}`;
  const [appliedQuery, setAppliedQuery] = useState('');
  useEffect(() => {
    setAppliedQuery('');
  }, [filterKey]);
  const {
    data,
    isLoading,
    isFetching,
    isError,
    error,
    isSuccess,
    hasValidInputs,
  } = useBounce(appliedQuery);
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
                {selectedDate} · {lookback}-session lookback
              </Typography>
            </Box>
            {isActive ? (
              <TickerSearchForm key={filterKey} onApply={setAppliedQuery} />
            ) : null}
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
            {isActive && !isBusy && universeData ? (
              <>
                {universeData.coverage ? (
                  <CoverageBanner coverage={universeData.coverage} />
                ) : null}
                <Table
                  key={`${universe}-${appliedQuery}`}
                  rows={rows}
                  candidates={candidates}
                  label={labels[universe]}
                  appliedQuery={appliedQuery}
                />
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
