import '@testing-library/jest-dom';
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import App from '../renderer/App';
import useStore from '../renderer/hooks/useStore';
import {
  IBounceResults,
  IpcResponse,
  IpcSuccess,
  ISessionPage,
} from '../types';

const sessions: IpcSuccess<ISessionPage> = {
  ok: true,
  data: {
    items: [
      {
        epoch: 1792963200000,
        date_string: '2026-10-26',
        max_lookback: 120,
      },
      {
        epoch: 1793059200000,
        date_string: '2026-10-27',
        max_lookback: 240,
      },
    ],
    next_cursor: null,
  },
};

const results: IpcSuccess<IBounceResults> = {
  ok: true,
  data: {
    schema_version: 2,
    market: 'US',
    date: '2026-10-27',
    lookback: 20,
    whole_market: {
      rows: [
        {
          id: 1,
          ticker: 'XYZ',
          open: 140,
          high: 148,
          close: 147,
          volume: 1234567,
          open_close_change_pct: 5,
          lookback_change_pct: -12.5,
          previous_all_time_high: 146,
        },
      ],
      coverage: {
        status: 'exact',
        universe_provenance: 'archived_tickers+local_ohlcv',
        exclusions_count: 0,
        unseeded_count: 0,
      },
    },
    macd_history: {
      rows: [
        {
          id: 1,
          ticker: 'OLD',
          open: 40,
          high: 44,
          close: 43,
          volume: 987654,
          open_close_change_pct: 7.5,
          lookback_change_pct: -8.25,
          previous_all_time_high: 43.5,
        },
      ],
      coverage: {
        status: 'degraded',
        universe_provenance: 'recoverable_macd_membership',
        exclusions_count: 3,
        unseeded_count: null,
      },
    },
  },
};

const getDates = jest.fn<
  Promise<IpcResponse<ISessionPage>>,
  [request?: unknown]
>();
const getBounceResults = jest.fn<
  Promise<IpcResponse<IBounceResults>>,
  [request?: unknown]
>();

const deferred = <T,>() => {
  let resolvePromise!: (value: T) => void;
  const promise = new Promise<T>((resolve) => {
    resolvePromise = resolve;
  });
  return { promise, resolve: resolvePromise };
};

const emptyResults = (): IpcResponse<IBounceResults> => ({
  ok: true,
  data: {
    ...results.data,
    whole_market: {
      ...results.data.whole_market,
      rows: [],
    },
    macd_history: {
      ...results.data.macd_history,
      rows: [],
    },
  },
});

describe('StockBounce US all-time-high screen', () => {
  beforeEach(() => {
    getDates.mockReset();
    getBounceResults.mockReset();
    getDates.mockResolvedValue(sessions);
    getBounceResults.mockResolvedValue(results);
    Object.defineProperty(window, 'electronAPI', {
      configurable: true,
      value: { getDates, getBounceResults },
    });
    useStore.setState({
      selectedDate: undefined,
      lookback: 20,
      activeUniverse: 'whole_market',
    });
  });

  it('renders every contracted field and switches independent top-20 lists without another request', async () => {
    render(<App />);

    expect(screen.queryByText(/Proudly created by/i)).toBeNull();
    const banner = screen.getByRole('banner');
    expect(banner).toBeInTheDocument();
    expect(
      within(banner).getByRole('tablist', { name: 'Bounce universe' })
    ).toBeVisible();
    expect(document.querySelector('.filters')).toBeNull();
    const controlsRow = document.querySelector('.controls-row');
    expect(controlsRow).not.toBeNull();
    expect(
      within(controlsRow as HTMLElement).getByLabelText('US trading session')
    ).toBeVisible();
    expect(
      within(controlsRow as HTMLElement).getByLabelText(
        'Lookback (trading sessions)'
      )
    ).toBeVisible();

    const table = await screen.findByRole('grid', {
      name: 'Whole Market top 20',
    });
    expect(getBounceResults).toHaveBeenCalledTimes(1);
    expect(getBounceResults).toHaveBeenCalledWith({
      date: '2026-10-27',
      lookback: 20,
    });
    expect(getDates).toHaveBeenCalledWith({ limit: 500 });

    [
      'Rank',
      'Ticker',
      'T open',
      'T high',
      'T close',
      'Volume',
      'Open-close change',
      'Lookback change',
      'Previous all-time high',
    ].forEach((name) => {
      expect(within(table).getByRole('columnheader', { name })).toBeVisible();
    });
    expect(within(table).getByText('XYZ')).toHaveAttribute(
      'href',
      'https://finance.yahoo.com/quote/XYZ'
    );
    expect(within(table).getByText('148')).toBeVisible();
    expect(within(table).getByText('1,234,567')).toBeVisible();
    expect(within(table).getByText('+5.00%')).toBeVisible();
    expect(within(table).getByText('−12.50%')).toBeVisible();
    expect(within(table).getByText('146')).toBeVisible();
    expect(within(table).getByText('1')).toBeVisible();
    expect(
      screen.getByText(/complete market coverage for this session/i)
    ).toBeInTheDocument();
    expect(screen.queryByText(/provenance:/i)).toBeNull();
    expect(
      screen.queryByText(/only sessions with complete v2 data/i)
    ).toBeNull();
    expect(screen.queryByRole('button', { name: 'Qualified' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'All stocks' })).toBeNull();

    const macdTab = screen.getByRole('tab', { name: 'MACD History' });
    fireEvent.click(macdTab);

    const macdTable = await screen.findByRole('grid', {
      name: 'MACD History top 20',
    });
    expect(within(macdTable).getByText('OLD')).toBeVisible();
    expect(
      screen.queryByRole('grid', { name: 'Whole Market top 20' })
    ).toBeNull();
    expect(
      screen.getByText(
        /3 stocks skipped due to incomplete price history — results may be partial\./i
      )
    ).toBeVisible();
    expect(screen.queryByText(/unseeded exclusions/i)).toBeNull();
    expect(getBounceResults).toHaveBeenCalledTimes(1);
  });

  it('does not double-count unseeded_count into exclusions_count in coverage banner', async () => {
    const positiveCoverage = {
      ...results,
      data: {
        ...results.data,
        whole_market: {
          ...results.data.whole_market,
          coverage: {
            ...results.data.whole_market.coverage,
            status: 'degraded' as const,
            exclusions_count: 5,
            unseeded_count: 2,
          },
        },
      },
    };
    getBounceResults.mockResolvedValue(positiveCoverage);
    render(<App />);

    await screen.findByRole('grid', { name: 'Whole Market top 20' });
    expect(
      screen.getByText(
        /5 stocks skipped due to incomplete price history — results may be partial\./i
      )
    ).toBeVisible();
    expect(screen.queryByText(/7 stocks skipped/i)).toBeNull();
    expect(screen.queryByText(/provenance:/i)).toBeNull();

    fireEvent.click(screen.getByRole('tab', { name: 'MACD History' }));
    expect(
      await screen.findByText(
        /3 stocks skipped due to incomplete price history — results may be partial\./i
      )
    ).toBeVisible();
  });

  it('shows warning instead of complete coverage when exact snapshot has exclusions', async () => {
    getBounceResults.mockResolvedValue({
      ...results,
      data: {
        ...results.data,
        whole_market: {
          ...results.data.whole_market,
          coverage: {
            ...results.data.whole_market.coverage,
            status: 'exact' as const,
            exclusions_count: 2,
            unseeded_count: 0,
          },
        },
      },
    });
    render(<App />);

    await screen.findByRole('grid', { name: 'Whole Market top 20' });
    expect(
      screen.getByText(
        /2 stocks skipped due to incomplete price history — results may be partial\./i
      )
    ).toBeVisible();
    expect(
      screen.queryByText(/complete market coverage for this session/i)
    ).toBeNull();
  });

  it('paginates sessions and selects the latest complete session', async () => {
    getDates
      .mockResolvedValueOnce({
        ok: true,
        data: {
          items: [sessions.data.items[0]],
          next_cursor: 'opaque-page-2',
        },
      })
      .mockResolvedValueOnce({
        ok: true,
        data: {
          items: [sessions.data.items[1]],
          next_cursor: null,
        },
      });
    render(<App />);

    await screen.findByRole('grid', { name: 'Whole Market top 20' });
    expect(getDates).toHaveBeenNthCalledWith(1, { limit: 500 });
    expect(getDates).toHaveBeenNthCalledWith(2, {
      cursor: 'opaque-page-2',
      limit: 500,
    });
    expect(screen.getByLabelText('US trading session')).toHaveValue(
      '2026-10-27'
    );
  });

  it('supports keyboard tabs, labeled date and lookback controls, and bounded lookbacks', async () => {
    render(<App />);
    await screen.findByRole('grid', { name: 'Whole Market top 20' });

    const wholeTab = screen.getByRole('tab', { name: 'Whole Market' });
    wholeTab.focus();
    fireEvent.keyDown(wholeTab, { key: 'ArrowRight' });
    const macdTab = screen.getByRole('tab', { name: 'MACD History' });
    expect(macdTab).toHaveAttribute('aria-selected', 'true');
    expect(macdTab).toHaveFocus();
    expect(getBounceResults).toHaveBeenCalledTimes(1);

    fireEvent.change(screen.getByLabelText('US trading session'), {
      target: { value: '2026-10-26' },
    });
    await waitFor(() =>
      expect(getBounceResults).toHaveBeenLastCalledWith({
        date: '2026-10-26',
        lookback: 20,
      })
    );

    const lookback = screen.getByLabelText('Lookback (trading sessions)');
    expect(lookback).toHaveAttribute('max', '120');
    fireEvent.change(lookback, { target: { value: '60' } });
    expect(getBounceResults).toHaveBeenCalledTimes(2);
    fireEvent.blur(lookback);
    await waitFor(() =>
      expect(getBounceResults).toHaveBeenLastCalledWith({
        date: '2026-10-26',
        lookback: 60,
      })
    );
    expect(getBounceResults).toHaveBeenCalledTimes(3);

    fireEvent.change(lookback, { target: { value: '121' } });
    fireEvent.keyDown(lookback, { key: 'Enter' });
    expect(
      await screen.findByText(/lookback must be between 1 and 120/i)
    ).toBeVisible();
    expect(getBounceResults).toHaveBeenCalledTimes(3);
    expect(document.querySelector('[aria-live="polite"]')).not.toBeNull();
  });

  it('announces loading with visible header and skeleton loader, and provides independent empty states', async () => {
    const pending = deferred<IpcResponse<IBounceResults>>();
    getBounceResults.mockReturnValue(pending.promise);
    render(<App />);

    const loader = await screen.findByRole('status', {
      name: /loading whole market and macd history results/i,
    });
    expect(loader).toBeVisible();
    expect(loader).not.toHaveTextContent(/loading both top-20 lists/i);
    const panel = screen.getByRole('tabpanel');
    expect(
      within(panel).getByRole('heading', { name: 'Whole Market' })
    ).toBeVisible();
    expect(
      within(panel).getByText('2026-10-27 · 20-session lookback')
    ).toBeVisible();
    pending.resolve(emptyResults());

    expect(
      await screen.findByText(/no whole market stocks qualified/i)
    ).toBeVisible();
    fireEvent.click(screen.getByRole('tab', { name: 'MACD History' }));
    expect(
      await screen.findByText(/no macd history stocks qualified/i)
    ).toBeVisible();
    expect(getBounceResults).toHaveBeenCalledTimes(1);
  });

  it('hides coverage banner during refetch and restores it underneath search bar once loaded', async () => {
    const refetchPending = deferred<IpcResponse<IBounceResults>>();
    getBounceResults
      .mockResolvedValueOnce(results)
      .mockReturnValueOnce(refetchPending.promise);
    render(<App />);

    await screen.findByRole('grid', { name: 'Whole Market top 20' });
    const coverageNote = screen.getByRole('note', {
      name: /exact coverage details/i,
    });
    expect(coverageNote).toBeVisible();
    const searchInput = screen.getByLabelText('Search ticker');
    expect(
      // eslint-disable-next-line no-bitwise
      searchInput.compareDocumentPosition(coverageNote) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();

    fireEvent.change(screen.getByLabelText('US trading session'), {
      target: { value: '2026-10-26' },
    });

    expect(
      await screen.findByRole('status', {
        name: /loading whole market and macd history results/i,
      })
    ).toBeVisible();
    expect(
      screen.queryByRole('note', { name: /coverage details/i })
    ).toBeNull();
    expect(screen.getByRole('heading', { name: 'Whole Market' })).toBeVisible();
    const panel = screen.getByRole('tabpanel');
    expect(
      within(panel).getByText('2026-10-26 · 20-session lookback')
    ).toBeVisible();
    expect(screen.queryByText('2026-10-27 · 20-session lookback')).toBeNull();

    refetchPending.resolve({
      ...results,
      data: { ...results.data, date: '2026-10-26' },
    });
    await screen.findByRole('grid', { name: 'Whole Market top 20' });
    expect(
      screen.getByRole('note', { name: /exact coverage details/i })
    ).toBeVisible();
  });

  it('enforces maxLength 5 and auto-uppercases ticker search input', async () => {
    render(<App />);
    await screen.findByRole('grid', { name: 'Whole Market top 20' });

    const searchInput = screen.getByLabelText('Search ticker');
    expect(searchInput).toHaveAttribute('maxlength', '5');
    fireEvent.change(searchInput, { target: { value: 'aapl' } });
    expect(searchInput).toHaveValue('AAPL');
  });

  it('surfaces missing-credential and structured session errors', async () => {
    getDates.mockResolvedValue({
      ok: false,
      error: {
        code: 'MARKETEYE_API_KEY_MISSING',
        message:
          'StockBounce is not configured. Set MARKETEYE_API_KEY in the desktop main process.',
      },
    });
    render(<App />);

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('MARKETEYE_API_KEY_MISSING');
    expect(alert).toHaveTextContent('Set MARKETEYE_API_KEY');
    expect(getBounceResults).not.toHaveBeenCalled();
  });

  it('surfaces structured result errors without replacing the controls', async () => {
    getBounceResults.mockResolvedValue({
      ok: false,
      error: {
        code: 'BOUNCE_SESSION_NOT_READY',
        message: 'The selected session is still being prepared.',
        details: { date: '2026-10-27' },
      },
    });
    render(<App />);

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('BOUNCE_SESSION_NOT_READY');
    expect(alert).toHaveTextContent('still being prepared');
    expect(screen.getByLabelText('US trading session')).toBeEnabled();
    expect(screen.getByLabelText('Lookback (trading sessions)')).toBeEnabled();
  });

  it('commits lookback edits on Enter instead of requesting per keystroke', async () => {
    render(<App />);
    await screen.findByRole('grid', { name: 'Whole Market top 20' });
    const lookback = screen.getByLabelText('Lookback (trading sessions)');

    fireEvent.change(lookback, { target: { value: '1' } });
    fireEvent.change(lookback, { target: { value: '12' } });
    fireEvent.change(lookback, { target: { value: '120' } });
    expect(getBounceResults).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(lookback, { key: 'Enter' });
    await waitFor(() =>
      expect(getBounceResults).toHaveBeenLastCalledWith({
        date: '2026-10-27',
        lookback: 120,
      })
    );
    expect(getBounceResults).toHaveBeenCalledTimes(2);
  });

  it('explains when a selected session has no supported lookback', async () => {
    getDates.mockResolvedValue({
      ok: true,
      data: {
        items: [
          {
            epoch: 1792876800000,
            date_string: '2026-10-25',
            max_lookback: 0,
          },
          ...sessions.data.items,
        ],
        next_cursor: null,
      },
    });
    render(<App />);
    await screen.findByRole('grid', { name: 'Whole Market top 20' });

    fireEvent.change(screen.getByLabelText('US trading session'), {
      target: { value: '2026-10-25' },
    });
    expect(
      await screen.findByText(/no prior sessions; lookback unavailable/i)
    ).toBeVisible();
    const lookback = screen.getByLabelText('Lookback (trading sessions)');
    expect(lookback).toBeDisabled();
    expect(lookback).toHaveAttribute('aria-describedby', 'lookback-hint');
    expect(getBounceResults).toHaveBeenCalledTimes(1);
  });

  it.each([
    {
      provenance: 'archived_macd_membership',
      exclusions: 2,
      expected:
        /2 stocks skipped due to incomplete price history — results may be partial\./i,
    },
    {
      provenance: 'partial_archived_macd_membership',
      exclusions: 0,
      expected:
        /some historical stocks may be missing from this session — results may be partial\./i,
    },
  ])(
    'shows plain-English degraded coverage for $provenance with $exclusions exclusions',
    async ({ provenance, exclusions, expected }) => {
      getBounceResults.mockResolvedValue({
        ok: true,
        data: {
          ...results.data,
          whole_market: {
            ...results.data.whole_market,
            coverage: {
              ...results.data.whole_market.coverage,
              status: 'degraded',
              universe_provenance: provenance,
              exclusions_count: exclusions,
            },
          },
        },
      });
      render(<App />);

      await screen.findByRole('grid', { name: 'Whole Market top 20' });
      expect(screen.getByText(expected)).toBeVisible();
      expect(screen.queryByText(/provenance:/i)).toBeNull();
      expect(screen.queryByText(/reconstructed membership/i)).toBeNull();
    }
  );

  it('removes legacy workflow controls and preserves focus during status updates', async () => {
    const pending = deferred<IpcResponse<IBounceResults>>();
    getBounceResults.mockReturnValue(pending.promise);
    render(<App />);
    const lookback = await screen.findByLabelText(
      'Lookback (trading sessions)'
    );
    lookback.focus();

    expect(screen.queryByText('Short Term')).toBeNull();
    expect(screen.queryByText('Long Term')).toBeNull();
    expect(screen.queryByLabelText(/closing price range/i)).toBeNull();
    expect(screen.queryByLabelText(/tracking period/i)).toBeNull();
    expect(
      screen.queryByRole('columnheader', { name: /frequencies/i })
    ).toBeNull();

    pending.resolve(results);
    await screen.findByRole('grid', { name: 'Whole Market top 20' });
    expect(lookback).toHaveFocus();
  });

  it('paginates DataGrid at 10 per page, styles ticker links, and filters rows with client ticker search', async () => {
    const twelveRows = Array.from({ length: 12 }, (_, idx) => ({
      id: idx + 1,
      ticker: `TK${idx + 1}`,
      open: 100 + idx,
      high: 110 + idx,
      close: 108 + idx,
      volume: 100000 + idx,
      open_close_change_pct: 5 + idx * 0.1,
      lookback_change_pct: -10 - idx * 0.1,
      previous_all_time_high: 109 + idx,
    }));
    getBounceResults.mockResolvedValue({
      ok: true,
      data: {
        ...results.data,
        whole_market: {
          ...results.data.whole_market,
          rows: twelveRows,
        },
      },
    });
    render(<App />);

    const table = await screen.findByRole('grid', {
      name: 'Whole Market top 20',
    });
    expect(within(table).getByText('TK1')).toHaveClass('ticker-link');
    expect(within(table).queryByText('TK11')).toBeNull();
    expect(within(table).getByText(/1[–-]10 of 12/)).toBeVisible();

    const searchInput = screen.getByLabelText('Search ticker');
    fireEvent.change(searchInput, { target: { value: 'tk11' } });
    fireEvent.click(screen.getByRole('button', { name: 'Search' }));

    const filteredTable = await screen.findByRole('grid', {
      name: 'Whole Market top 20',
    });
    expect(within(filteredTable).getByText('TK11')).toBeVisible();
    expect(within(filteredTable).queryByText('TK1')).toBeNull();
    expect(within(filteredTable).getByText(/1[–-]1 of 1/)).toBeVisible();

    fireEvent.click(screen.getByRole('button', { name: 'Clear' }));
    expect(searchInput).toHaveValue('');
    const resetTable = await screen.findByRole('grid', {
      name: 'Whole Market top 20',
    });
    expect(within(resetTable).getByText('TK1')).toBeVisible();
    expect(within(resetTable).getByText(/1[–-]10 of 12/)).toBeVisible();
  });

  it('searches server-side with q and displays candidates with plain-English Qualifies chips and rank', async () => {
    const rowWithoutId = {
      ...results.data.whole_market.rows[0],
      id: undefined as unknown as number,
    };
    getBounceResults.mockResolvedValue({
      ok: true,
      data: {
        ...results.data,
        whole_market: {
          ...results.data.whole_market,
          rows: [rowWithoutId],
          candidates: [
            {
              ...rowWithoutId,
              rank: 1,
              qualifies: true,
              failed_checks: [],
            },
            {
              ticker: 'MISS',
              rank: 42,
              open: 50,
              high: 51,
              close: 49,
              volume: 50000,
              open_close_change_pct: -2,
              lookback_change_pct: null,
              previous_all_time_high: 60,
              qualifies: false,
              failed_checks: ['missing_history', 'ath_broken'],
            },
          ],
        },
      },
    });
    render(<App />);

    const qualifiedGrid = await screen.findByRole('grid', {
      name: 'Whole Market top 20',
    });
    expect(within(qualifiedGrid).getByText('1')).toBeVisible();
    expect(within(qualifiedGrid).queryByText('MISS')).toBeNull();
    expect(
      within(qualifiedGrid).queryByRole('columnheader', { name: 'Qualifies' })
    ).toBeNull();

    const searchInput = screen.getByLabelText('Search ticker');
    fireEvent.change(searchInput, { target: { value: 'MISS' } });
    fireEvent.click(screen.getByRole('button', { name: 'Search' }));

    await waitFor(() =>
      expect(getBounceResults).toHaveBeenLastCalledWith({
        date: '2026-10-27',
        lookback: 20,
        q: 'MISS',
      })
    );

    const searchGrid = await screen.findByRole('grid', {
      name: 'Whole Market search results',
    });
    expect(
      within(searchGrid).getByRole('columnheader', { name: 'Qualifies' })
    ).toBeVisible();
    expect(within(searchGrid).getByText('MISS')).toBeVisible();
    expect(within(searchGrid).getByText('42')).toBeVisible();
    expect(within(searchGrid).getByText('Missing price history')).toBeVisible();
    expect(within(searchGrid).getByText('Below ATH threshold')).toBeVisible();
    expect(within(searchGrid).getAllByText('—').length).toBeGreaterThanOrEqual(
      1
    );
    expect(within(searchGrid).queryByText('0.00%')).toBeNull();
    expect(within(searchGrid).queryByText('+0.00%')).toBeNull();
  });

  it('switches ATH proximity threshold tabs and refetches with ath_threshold_pct', async () => {
    getBounceResults.mockResolvedValue({
      ok: true,
      data: {
        ...results.data,
        whole_market: {
          ...results.data.whole_market,
          rows: [
            {
              ...results.data.whole_market.rows[0],
              ath_distance_pct: 1.37,
            },
          ],
        },
      },
    });
    render(<App />);

    const grid = await screen.findByRole('grid', {
      name: 'Whole Market top 20',
    });
    expect(within(grid).getByText('+1.37%')).toBeVisible();

    fireEvent.click(screen.getByRole('tab', { name: 'Within 10% of ATH' }));

    await waitFor(() =>
      expect(getBounceResults).toHaveBeenLastCalledWith({
        date: '2026-10-27',
        lookback: 20,
        ath_threshold_pct: 10,
      })
    );
    expect(
      screen.getByText(/within 10% of their prior all-time high/i)
    ).toBeVisible();
  });

  it('uses All-time-high labels on wide viewports and ATH labels on narrow viewports', async () => {
    const originalMatchMedia = window.matchMedia;
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      configurable: true,
      value: jest.fn().mockImplementation((query: string) => ({
        matches: query === '(min-width:960px)',
        media: query,
        onchange: null,
        addListener: jest.fn(),
        removeListener: jest.fn(),
        addEventListener: jest.fn(),
        removeEventListener: jest.fn(),
        dispatchEvent: jest.fn(),
      })),
    });

    try {
      render(<App />);
      await screen.findByRole('grid', { name: 'Whole Market top 20' });
      expect(
        screen.getByRole('tab', { name: '> All-time-high (0%)' })
      ).toBeVisible();
      expect(
        screen.getByRole('tab', { name: 'Within 5% of All-time-high' })
      ).toBeVisible();
      expect(
        screen.getByRole('tab', { name: 'Within 10% of All-time-high' })
      ).toBeVisible();
      expect(
        screen.getByRole('tab', { name: 'Within 20% of All-time-high' })
      ).toBeVisible();
    } finally {
      Object.defineProperty(window, 'matchMedia', {
        writable: true,
        configurable: true,
        value: originalMatchMedia,
      });
    }
  });

  it('searches across rows without Qualifies column when candidates is empty', async () => {
    getBounceResults.mockResolvedValue({
      ok: true,
      data: {
        ...results.data,
        whole_market: {
          ...results.data.whole_market,
          candidates: [],
        },
      },
    });
    render(<App />);

    await screen.findByRole('grid', {
      name: 'Whole Market top 20',
    });
    const searchInput = screen.getByLabelText('Search ticker');
    fireEvent.change(searchInput, { target: { value: 'XYZ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Search' }));

    const searchedTable = await screen.findByRole('grid', {
      name: 'Whole Market top 20',
    });
    expect(within(searchedTable).getByText('XYZ')).toBeVisible();
    expect(
      within(searchedTable).queryByRole('columnheader', { name: 'Qualifies' })
    ).toBeNull();
  });

  it('resets pagination to page 1 on search and shows no-matches message instead of empty grid', async () => {
    const twelveRows = Array.from({ length: 12 }, (_, index) => ({
      id: index + 1,
      ticker: `TKR${String(index + 1).padStart(2, '0')}`,
      open: 100 + index,
      high: 110 + index,
      close: 108 + index,
      volume: 100000 + index * 1000,
      open_close_change_pct: 8,
      lookback_change_pct: -5,
      previous_all_time_high: 105 + index,
    }));
    getBounceResults.mockResolvedValue({
      ok: true,
      data: {
        ...results.data,
        whole_market: {
          ...results.data.whole_market,
          rows: twelveRows,
        },
      },
    });
    render(<App />);

    const table = await screen.findByRole('grid', {
      name: 'Whole Market top 20',
    });
    fireEvent.click(
      within(table).getByRole('button', { name: /go to next page/i })
    );
    expect(within(table).getByText(/11[–-]12 of 12/)).toBeVisible();

    const searchInput = screen.getByLabelText('Search ticker');
    fireEvent.change(searchInput, { target: { value: 'TKR01' } });
    fireEvent.click(screen.getByRole('button', { name: 'Search' }));

    const filteredTable = await screen.findByRole('grid', {
      name: 'Whole Market top 20',
    });
    expect(within(filteredTable).getByText('TKR01')).toBeVisible();
    expect(within(filteredTable).getByText(/1[–-]1 of 1/)).toBeVisible();

    fireEvent.change(searchInput, { target: { value: 'ZZZZ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Search' }));

    expect(
      await screen.findByText(/no matching tickers for "ZZZZ"/i)
    ).toBeVisible();
    expect(screen.queryByRole('grid')).toBeNull();
    expect(screen.getByRole('button', { name: 'Clear' })).toBeVisible();
  });

  it('allows searching candidates even when no stocks qualified', async () => {
    getBounceResults.mockResolvedValue({
      ok: true,
      data: {
        ...results.data,
        whole_market: {
          ...results.data.whole_market,
          rows: [],
          candidates: [
            {
              id: 1,
              ticker: 'MISS',
              open: 50,
              high: 51,
              close: 49,
              volume: 50000,
              open_close_change_pct: -2,
              lookback_change_pct: -5,
              previous_all_time_high: 60,
              qualifies: false,
              failed_checks: ['ath_broken'],
            },
          ],
        },
      },
    });
    render(<App />);

    expect(
      await screen.findByText(/no whole market stocks qualified/i)
    ).toBeVisible();

    const searchInput = screen.getByLabelText('Search ticker');
    fireEvent.change(searchInput, { target: { value: 'MISS' } });
    fireEvent.click(screen.getByRole('button', { name: 'Search' }));

    const searchGrid = await screen.findByRole('grid', {
      name: 'Whole Market search results',
    });
    expect(within(searchGrid).getByText('MISS')).toBeVisible();
    expect(within(searchGrid).getByText('Below ATH threshold')).toBeVisible();
  });
});

describe('StockBounce reflow styles', () => {
  it('keeps the page reflowable, removes .filters card, and confines horizontal overflow to the table', () => {
    const css = jest
      .requireActual<typeof import('fs')>('fs')
      .readFileSync(`${process.cwd()}/src/renderer/App.css`, 'utf8');
    const bodyRule = css.match(/(?:^|\n)body\s*\{[^}]*\}/)?.[0] || '';

    expect(bodyRule).not.toContain('min-width');
    expect(css).not.toMatch(/(?:^|\n)\.filters\s*\{/);
    expect(css).toMatch(/\.controls-row\s*\{[^}]*display:\s*flex/);
    expect(css).toMatch(
      /\.controls-row\s*\{[^}]*justify-content:\s*space-between/
    );
    expect(css).toMatch(/\.table-scroll\s*\{[^}]*overflow-x:\s*auto/);
  });
});
