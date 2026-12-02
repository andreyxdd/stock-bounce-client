import ShowChartIcon from '@mui/icons-material/ShowChart';
import { AppBar, Box, Toolbar, Typography } from '@mui/material';
import UniverseTabs from './UniverseTabs';

const Navbar = () => {
  return (
    <Box sx={{ flexGrow: 1 }}>
      <AppBar position="static" color="primary">
        <Toolbar>
          <Box
            aria-hidden
            sx={{
              mr: 2,
              display: 'inline-flex',
              alignItems: 'center',
              color: 'inherit',
            }}
          >
            <ShowChartIcon sx={{ color: 'secondary.main', fontSize: 32 }} />
          </Box>
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="h6" component="div">
              StockBounce
            </Typography>
            <Typography variant="caption" sx={{ color: 'secondary.light' }}>
              US · NYSE / NASDAQ
            </Typography>
          </Box>
        </Toolbar>
        <Box
          sx={{
            px: 2,
            borderTop: '1px solid rgba(255, 255, 255, 0.16)',
            bgcolor: 'primary.main',
          }}
        >
          <UniverseTabs />
        </Box>
      </AppBar>
    </Box>
  );
};

export default Navbar;
