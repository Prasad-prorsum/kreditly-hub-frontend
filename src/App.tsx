import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { SessionProvider } from "./Store/session.tsx";
import { Toaster } from "./components/ui/sonner";

// Pages
import Home from "./pages/Home.tsx";
import AppLayout from "./pages/AppLayout.tsx";
// Dashboard Pages
import DashboardHome from "./pages/Dashboard/DashboardHome.tsx";

import Compare from "./pages/Borrower/Compare.tsx";
import Credit from "./pages/Borrower/Credit.tsx";
import Loans from "./pages/Borrower/Loans.tsx";

import Opportunities from "./pages/Lender/Opportunities/Opportunities.tsx";
import OpportunityDetail from "./pages/Lender/Opportunities/OpportunityDetail.tsx";
import Matched from "./pages/Lender/Matched.tsx";
import Portfolio from "./pages/Lender/Portfolio.tsx";
import Returns from "./pages/Lender/Returns.tsx";
import Analytics from "./pages/Lender/Analytics.tsx";
import Notifications from "./pages/Notification/Notifications.tsx";
import LoginPage from "./pages/Login/LoginPage.tsx";
import TicketDetails from "./pages/Support/TicketDetails.tsx";
import SupportPage from "./pages/Support/Support.tsx";
import TransactionDetails from "./pages/Transactions/TransactionDetails.tsx";
import TransactionsPage from "./pages/Transactions/Transactions.tsx";
import RepaymentsPage from "./pages/Repayments/Repayments.tsx";
import ApplicationsPage from "./pages/Applications/Applications.tsx";
import PaymentSuccess from "./pages/Repayments/PaymentSuccess.tsx";
import PaymentPage from "./pages/Repayments/PaymentPage.tsx";
import PaymentGatewayPage from "./pages/Repayments/PaymentGatewayPage.tsx";
import ApplicationDetails from "./pages/Applications/ApplicationDetails.tsx";
import RepaymentDetails from "./pages/Repayments/RepaymentsDetails.tsx";
import ProfilePage from "./pages/Profile/Profile.tsx";
import Apply from "./pages/Borrower/Apply/Apply.tsx";
import OffersPage from "./pages/Borrower/Offer/Offers.tsx";
// import "./Styles/styles.css";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: false,
    },
  },
});

function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

import { ProtectedRoute } from "./routes/ProtectedRoute";
import { PublicRoute } from "./routes/PublicRoute";

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          {/* Guest / Public-only routes: If already logged in, redirect to /app */}
          <Route
            path="/"
            element={
              <PublicRoute>
                <Home />
              </PublicRoute>
            }
          />
          <Route
            path="/login"
            element={
              <PublicRoute>
                <LoginPage />
              </PublicRoute>
            }
          />

          {/* Protected App routes: If NOT logged in, redirect to /login */}
          <Route
            path="/app"
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            {/* Common Routes for both roles */}
            <Route index element={<DashboardHome />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="transactions" element={<TransactionsPage />} />
            <Route
              path="transactions/:transactionId"
              element={<TransactionDetails />}
            />
            <Route path="support" element={<SupportPage />} />
            <Route
              path="support/tickets/:ticketId"
              element={<TicketDetails />}
            />

            {/* Borrower-Only Routes: Lenders cannot access these */}
            <Route element={<ProtectedRoute allowedRoles="borrower" />}>
              <Route path="apply" element={<Apply />} />
              <Route path="applications" element={<ApplicationsPage />} />
              <Route
                path="application/:applicationId"
                element={<ApplicationDetails />}
              />
              <Route path="offers" element={<OffersPage />} />
              <Route path="compare" element={<Compare />} />
              <Route path="credit" element={<Credit />} />
              <Route path="loans" element={<Loans />} />
              <Route path="repayments" element={<RepaymentsPage />} />
              <Route
                path="repayments/:RepaymentId"
                element={<RepaymentDetails />}
              />
              <Route path="payment/:loanId" element={<PaymentPage />} />
              <Route
                path="payment/success/:paymentId"
                element={<PaymentSuccess />}
              />
           
            </Route>
               <Route path="payment-gateway" element={<PaymentGatewayPage />} />

            {/* Lender-Only Routes: Borrowers cannot access these */}
            <Route element={<ProtectedRoute allowedRoles="lender" />}>
              <Route path="opportunities" element={<Opportunities />} />
              <Route path="opportunities/:id" element={<OpportunityDetail />} />
              <Route path="matched" element={<Matched />} />
              <Route path="portfolio" element={<Portfolio />} />
              <Route path="returns" element={<Returns />} />
              <Route path="analytics" element={<Analytics />} />
            </Route>
          </Route>

          {/* Fallback 404 */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
      <Toaster position="top-right" />
    </QueryClientProvider>
  );
}

export default App;
