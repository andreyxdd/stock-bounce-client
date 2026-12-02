import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';
import { athThresholdSubtitle } from '../../config/athThresholds';
import AthThresholdTabs from './AthThresholdTabs';
import Navbar from './Navbar';
import DatePicker from './DatePicker';
import useDates from '../hooks/useDates';
import useStore from '../hooks/useStore';
import PeriodPicker from './PeriodPicker';

interface ILayoutProps {
  children: React.ReactNode;
}

const Layout = ({ children }: ILayoutProps) => {
  const { data: sessions, isLoading, isError, error } = useDates();
  const athThresholdPct = useStore((state) => state.athThresholdPct);

  return (
    <Box className="app-shell" sx={{ minHeight: '100vh' }}>
      <Navbar />
      <AthThresholdTabs />
      <Container maxWidth="xl" sx={{ py: 3, minHeight: 630 }}>
        <Box className="controls-row">
          <PeriodPicker />
          <Box className="controls-date">
            <DatePicker />
          </Box>
        </Box>
        <Typography
          id="screen-title"
          variant="h6"
          component="h1"
          sx={{ mb: 1, fontSize: 30, letterSpacing: '-0.03em' }}
        >
          All-time-high bounces
        </Typography>
        <Typography sx={{ mb: 3, maxWidth: '75ch', color: 'text.secondary' }}>
          {athThresholdSubtitle(athThresholdPct)}
        </Typography>

        {isLoading ? (
          <Alert severity="info" role="status" sx={{ mb: 2 }}>
            <Skeleton width="60%" />
            Loading available US trading sessions…
          </Alert>
        ) : null}

        {isError ? (
          <Alert severity="error" role="alert" sx={{ mb: 2 }}>
            <strong>{error?.code || 'SESSIONS_REQUEST_FAILED'}</strong>
            <br />
            {error?.message ||
              'Available sessions could not be loaded. Try again later.'}
          </Alert>
        ) : null}

        {!isLoading && !isError && sessions?.length === 0 ? (
          <Alert severity="info" role="status" sx={{ mb: 2 }}>
            No US sessions with complete v2 data are available.
          </Alert>
        ) : null}

        {sessions && sessions.length > 0 ? children : null}
      </Container>
    </Box>
  );
};

export default Layout;
