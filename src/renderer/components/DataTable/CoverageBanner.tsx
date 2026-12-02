import Alert from '@mui/material/Alert';
import { ICoverage } from '../../../types';

const CoverageBanner = ({ coverage }: { coverage: ICoverage }) => {
  const skippedCount = coverage.exclusions_count;
  const isDegraded = coverage.status === 'degraded' || skippedCount > 0;

  let message = 'Complete market coverage for this session.';
  if (isDegraded) {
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
