import create from 'zustand';
import { AthThreshold } from '../../config/athThresholds';
import { Universe } from '../../types';

export interface IState {
  selectedDate: string | undefined;
  lookback: number;
  athThresholdPct: AthThreshold;
  activeUniverse: Universe;
}

const initialState: IState = {
  selectedDate: undefined,
  lookback: 20,
  athThresholdPct: 0,
  activeUniverse: 'whole_market',
};

const useStore = create<IState>(() => ({ ...initialState }));

export default useStore;
