import Alert from '@mui/material/Alert';
import { ICoverage } from '../../../types';

const CoverageBanner = ({ coverage }: { coverage: ICoverage }) => {
  const skippedCount = coverage.exclusions_count;
  const isDegraded = coverage.status === 'degraded' || skippedCount > 0;

  let message = 'Complete market coverage for this session.';
  if (isDegraded) {
    if (skippedCount > 0) {
      const notIncluded =
        skippedCount === 1 ? '1 stock is' : `${skippedCount} stocks are`;
      message = `${notIncluded} not included because we don't have their full price history for this date (for example: trading was halted, a day of data is missing, or the company is newly listed and its stock does not have enough data points in history).`;
    } else {
      message =
        'Some stocks may be missing from this session because their price history is incomplete.';
    }
  }

  return (
    <Alert
      severity={isDegraded ? 'warning' : 'info'}
      role="note"
      aria-label={`${
        isDegraded ? 'degraded' : coverage.status
      } coverage details`}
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

export default CoverageBanner;
