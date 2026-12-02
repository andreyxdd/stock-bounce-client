import { useQuery } from 'react-query';
import {
  IBounceResults,
  StockBounceError,
  unwrapIpcResponse,
} from '../../types';
import useDates from './useDates';
import useStore from './useStore';

const useBounce = (searchQuery = '') => {
  const selectedDate = useStore((state) => state.selectedDate);
  const lookback = useStore((state) => state.lookback);
  const athThresholdPct = useStore((state) => state.athThresholdPct);
  const normalizedQuery = searchQuery.trim().toUpperCase();
  const { data: sessions } = useDates();
  const selectedSession = sessions?.find(
    (session) => session.date_string === selectedDate
  );
  const hasValidInputs = Boolean(
    selectedDate &&
      selectedSession &&
      Number.isInteger(lookback) &&
      lookback >= 1 &&
      lookback <= selectedSession.max_lookback
  );

  const query = useQuery<IBounceResults, StockBounceError>(
    [
      'stock-bounce-v2-results',
      selectedDate,
      lookback,
      athThresholdPct,
      normalizedQuery,
    ],
    async () =>
      unwrapIpcResponse(
        await window.electronAPI.getBounceResults({
          date: selectedDate as string,
          lookback,
          ...(athThresholdPct > 0
            ? { ath_threshold_pct: athThresholdPct }
            : {}),
          ...(normalizedQuery ? { q: normalizedQuery } : {}),
        })
      ),
    {
      enabled: hasValidInputs,
      staleTime: Infinity,
      cacheTime: 0,
      retry: false,
      keepPreviousData: true,
    }
  );

  return { ...query, hasValidInputs };
};

export default useBounce;
