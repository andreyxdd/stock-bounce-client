import { MemoryRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import { QueryClient, QueryClientProvider } from 'react-query';
import appTheme from '../config/theme';
import Layout from './components/Layout';
import DataTable from './components/DataTable';
import './App.css';

const MainComponent = () => {
  return (
    <ThemeProvider theme={appTheme}>
      <Layout>
        <DataTable />
      </Layout>
    </ThemeProvider>
  );
};

const queryClient = new QueryClient();

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <Routes>
          <Route path="/" element={<MainComponent />} />
        </Routes>
      </Router>
    </QueryClientProvider>
  );
}
