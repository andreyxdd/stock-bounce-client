import ShowChartIcon from '@mui/icons-material/ShowChart';
import { AppBar, Box, IconButton, Toolbar, Typography } from '@mui/material';

const Navbar = () => {
  return (
    <Box sx={{ flexGrow: 1 }}>
      <AppBar position="static" color="primary">
        <Toolbar>
          <IconButton
            size="large"
            edge="start"
            color="inherit"
            aria-label="StockBounce"
            sx={{ mr: 2 }}
          >
            <ShowChartIcon sx={{ color: 'secondary.main' }} />
          </IconButton>
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="h6" component="div">
              StockBounce
            </Typography>
            <Typography variant="caption" sx={{ color: 'secondary.light' }}>
              US · NYSE / NASDAQ
            </Typography>
          </Box>
        </Toolbar>
      </AppBar>
    </Box>
  );
};

export default Navbar;
