import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Divider from '@mui/material/Divider';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';
import Navbar from './Navbar';
import DatePicker from './DatePicker';
import useDates from '../hooks/useDates';
import PeriodPicker from './PeriodPicker';

interface ILayoutProps {
  children: React.ReactNode;
}

const Layout = ({ children }: ILayoutProps) => {
  const { data: sessions, isLoading, isError, error } = useDates();

  return (
    <Box className="app-shell" sx={{ minHeight: '100vh' }}>
      <Navbar />
      <Box className="filters" sx={{ mx: 'auto' }}>
        <DatePicker />
        <PeriodPicker />
      </Box>
      <Divider />
      <Container maxWidth="xl" sx={{ py: 3, minHeight: 630 }}>
        <Typography
          id="screen-title"
          variant="h6"
          component="h1"
          sx={{ mb: 1, fontSize: 30, letterSpacing: '-0.03em' }}
        >
          All-time-high bounces
        </Typography>
        <Typography sx={{ mb: 3, maxWidth: '75ch', color: 'text.secondary' }}>
          Positive session movers that broke their prior all-time high after a
          negative lookback. Ranked independently within each universe.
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
