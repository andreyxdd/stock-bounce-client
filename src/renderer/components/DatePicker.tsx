import FormControl from '@mui/material/FormControl';
import FormHelperText from '@mui/material/FormHelperText';
import InputLabel from '@mui/material/InputLabel';
import Select, { SelectChangeEvent } from '@mui/material/Select';
import useDates from '../hooks/useDates';
import useStore from '../hooks/useStore';

const DatePicker = () => {
  const selectedDate = useStore((state) => state.selectedDate);
  const { data: sessions, isLoading } = useDates();

  const handleChange = (event: SelectChangeEvent<string>) => {
    const date = event.target.value;
    const session = sessions?.find((item) => item.date_string === date);
    if (!session) return;
    useStore.setState({
      selectedDate: date,
      lookback: Math.min(20, session.max_lookback),
    });
  };

  return (
    <FormControl
      size="small"
      sx={{ minWidth: 220 }}
      disabled={isLoading || !sessions?.length}
    >
      <InputLabel htmlFor="session-select" shrink>
        US trading session
      </InputLabel>
      <Select
        native
        id="session-select"
        value={selectedDate || ''}
        onChange={handleChange}
        inputProps={{ 'aria-label': 'US trading session' }}
      >
        {!selectedDate ? <option value="">Select a session</option> : null}
        {sessions?.map((session) => (
          <option key={session.date_string} value={session.date_string}>
            {session.date_string}
          </option>
        ))}
      </Select>
      <FormHelperText>Only sessions with complete v2 data</FormHelperText>
    </FormControl>
  );
};

export default DatePicker;
