import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import { KeyboardEvent } from 'react';
import { Universe } from '../../types';
import useStore from '../hooks/useStore';

const tabs: Array<{ key: Universe; label: string }> = [
  { key: 'whole_market', label: 'Whole Market' },
  { key: 'macd_history', label: 'MACD History' },
];

const UniverseTabs = () => {
  const activeUniverse = useStore((state) => state.activeUniverse);
  const activeIndex = tabs.findIndex((tab) => tab.key === activeUniverse);
  const value = activeIndex < 0 ? 0 : activeIndex;

  const selectTab = (nextIndex: number, focus = false) => {
    useStore.setState({ activeUniverse: tabs[nextIndex].key });
    if (focus) document.getElementById(`${tabs[nextIndex].key}-tab`)?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    let nextIndex: number | undefined;
    if (event.key === 'ArrowRight') nextIndex = (value + 1) % tabs.length;
    if (event.key === 'ArrowLeft')
      nextIndex = (value - 1 + tabs.length) % tabs.length;
    if (event.key === 'Home') nextIndex = 0;
    if (event.key === 'End') nextIndex = tabs.length - 1;
    if (nextIndex === undefined) return;
    event.preventDefault();
    selectTab(nextIndex, true);
  };

  return (
    <Tabs
      className="universe-tabs"
      value={value}
      onChange={(_event, nextIndex: number) => {
        selectTab(nextIndex);
      }}
      onKeyDown={handleKeyDown}
      aria-label="Bounce universe"
      indicatorColor="secondary"
      textColor="inherit"
    >
      {tabs.map((tab) => (
        <Tab
          key={tab.key}
          id={`${tab.key}-tab`}
          aria-label={tab.label}
          aria-controls={`${tab.key}-panel`}
          label={
            <>
              {tab.label}
              <span className="tab-limit">Top 20</span>
            </>
          }
        />
      ))}
    </Tabs>
  );
};

export default UniverseTabs;
