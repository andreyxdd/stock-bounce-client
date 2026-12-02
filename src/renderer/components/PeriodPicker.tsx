import Box from '@mui/material/Box';
import FormHelperText from '@mui/material/FormHelperText';
import TextField from '@mui/material/TextField';
import { useEffect, useState } from 'react';
import useDates from '../hooks/useDates';
import useStore from '../hooks/useStore';

const PeriodPicker = () => {
  const selectedDate = useStore((state) => state.selectedDate);
  const lookback = useStore((state) => state.lookback);
  const [draftLookback, setDraftLookback] = useState(String(lookback));
  const { data: sessions } = useDates();
  const selectedSession = sessions?.find(
    (session) => session.date_string === selectedDate
  );
  const maxLookback = selectedSession?.max_lookback;
  const draftValue = Number(draftLookback);
  const isValid = Boolean(
    maxLookback &&
      Number.isInteger(draftValue) &&
      draftValue >= 1 &&
      draftValue <= maxLookback
  );

  useEffect(() => {
    setDraftLookback(String(lookback));
  }, [lookback]);

  const commitLookback = () => {
    if (isValid && draftValue !== lookback)
      useStore.setState({ lookback: draftValue });
  };

  let lookbackHint = 'Select a session first';
  if (selectedSession) {
    lookbackHint =
      maxLookback === 0
        ? 'No prior sessions; lookback unavailable'
        : `1–${maxLookback} sessions have complete coverage`;
  }

  const showRangeError = Boolean(!isValid && maxLookback);

  return (
    <Box>
      <TextField
        id="lookback-input"
        label="Lookback (trading sessions)"
        size="small"
        sx={{ minWidth: 220 }}
        type="number"
        value={draftLookback}
        disabled={!selectedSession || maxLookback === 0}
        error={showRangeError}
        inputProps={{
          min: 1,
          max: maxLookback,
          step: 1,
          inputMode: 'numeric',
          'aria-invalid': showRangeError,
          'aria-describedby': showRangeError
            ? 'lookback-hint lookback-error'
            : 'lookback-hint',
        }}
        onChange={(event) => setDraftLookback(event.target.value)}
        onBlur={commitLookback}
        onKeyDown={(event) => {
          if (event.key === 'Enter') commitLookback();
        }}
      />
      <FormHelperText id="lookback-hint">{lookbackHint}</FormHelperText>
      {showRangeError ? (
        <FormHelperText id="lookback-error" error role="alert">
          Lookback must be between 1 and {maxLookback}.
        </FormHelperText>
      ) : null}
    </Box>
  );
};

export default PeriodPicker;
