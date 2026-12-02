import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import useMediaQuery from '@mui/material/useMediaQuery';
import { SyntheticEvent } from 'react';
import {
  ATH_THRESHOLDS,
  AthThreshold,
  athThresholdLabel,
} from '../../config/athThresholds';
import useStore from '../hooks/useStore';

function AthThresholdTabs() {
  const athThresholdPct = useStore((state) => state.athThresholdPct);
  const isWide = useMediaQuery('(min-width:960px)');

  const handleChange = (_event: SyntheticEvent, newThreshold: AthThreshold) => {
    useStore.setState({ athThresholdPct: newThreshold });
  };

  return (
    <Box sx={{ borderBottom: 1, borderColor: 'divider', px: 4 }}>
      <Tabs
        value={athThresholdPct}
        onChange={handleChange}
        variant="scrollable"
        scrollButtons="auto"
        aria-label="ATH proximity threshold"
      >
        {ATH_THRESHOLDS.map((threshold) => (
          <Tab
            key={threshold}
            label={athThresholdLabel(threshold, !isWide)}
            value={threshold}
          />
        ))}
      </Tabs>
    </Box>
  );
}

export default AthThresholdTabs;
