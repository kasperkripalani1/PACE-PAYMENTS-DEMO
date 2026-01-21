import { BrowserRouter, Routes, Route } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Layout } from "./components/Layout";
import {
  Dashboard,
  Debtors,
  PaymentPlans,
  AIAgents,
  Communications,
  CaseDetail,
  DebtorDetail,
  Clients,
  ClientDetail,
  Dunning,
  Negotiations,
  PaymentAllocation,
  NewCase,
  Login,
  NotFound,
} from "./pages";
import ErrorBoundary from "./components/ErrorBoundary";
import { ProtectedRoute } from "./components/ProtectedRoute";
import "./index.css";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      retry: 1,
    },
  },
});

function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
              <Route index element={<Dashboard />} />
              <Route path="cases" element={<Debtors />} />
              <Route path="cases/new" element={<NewCase />} />
              <Route path="cases/:id" element={<CaseDetail />} />
              <Route path="debtors" element={<Debtors />} />
              <Route path="debtors/:id" element={<DebtorDetail />} />
              <Route path="clients" element={<Clients />} />
              <Route path="clients/:id" element={<ClientDetail />} />
              <Route path="automation" element={<Dunning />} />
              <Route path="analytics" element={<Dashboard />} />
              <Route path="negotiations" element={<Negotiations />} />
              <Route path="finance" element={<PaymentAllocation />} />
              <Route path="finance/allocation" element={<PaymentAllocation />} />
              <Route path="payment-plans" element={<PaymentPlans />} />
              <Route path="ai-agents" element={<AIAgents />} />
              <Route path="communications" element={<Communications />} />
              <Route path="settings" element={<Dashboard />} />
            </Route>
            <Route path="/login" element={<Login />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;
