import { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { SignedIn, SignedOut, SignIn, SignUp, RedirectToSignIn, useAuth } from '@clerk/clerk-react';
import Layout from './Layout';
import Dashboard from './pages/Dashboard';
import NotFound from './pages/NotFound';
import Expenses from './pages/Expenses';
import Incomes from './pages/Incomes';
import Crops from './pages/Crops';
import Reports from './pages/Reports';
import Profile from './pages/Profile';
import Tasks from './pages/Tasks';
import DailyPrices from './pages/DailyPrices';
import AboutProject from './pages/AboutProject';
import LandingPage from './pages/LandingPage';
import api from './api';

function ClerkAxiosInterceptor({ children }) {
  const { getToken, isLoaded } = useAuth();
  const [ready, setReady] = useState(false);
  
  useEffect(() => {
    if (!isLoaded) return;

    const requestInterceptor = api.interceptors.request.use(async (config) => {
      try {
        const token = await getToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      } catch (err) {
        console.error('Error getting Clerk token:', err);
      }
      return config;
    });

    setReady(true);

    return () => {
      api.interceptors.request.eject(requestInterceptor);
    };
  }, [getToken, isLoaded]);

  if (!isLoaded || !ready) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-2">
          <div className="w-8 h-8 border-2 border-emerald-200 border-t-emerald-600 rounded-full animate-spin" />
          <p className="text-gray-400 font-medium text-xs">Authenticating...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

export default function App() {
  return (
    <ClerkAxiosInterceptor>
      <Routes>
        <Route path="/login/*" element={
          <div className="flex items-center justify-center min-h-screen bg-gray-50">
            <SignIn routing="path" path="/login" signUpUrl="/register" />
          </div>
        } />

        <Route path="/register/*" element={
          <div className="flex items-center justify-center min-h-screen bg-gray-50">
            <SignUp routing="path" path="/register" signInUrl="/login" />
          </div>
        } />

        <Route path="/" element={
          <>
            <SignedIn><Layout><Dashboard /></Layout></SignedIn>
            <SignedOut><LandingPage /></SignedOut>
          </>
        } />

        <Route path="/expenses" element={
          <>
            <SignedIn><Layout><Expenses /></Layout></SignedIn>
            <SignedOut><RedirectToSignIn /></SignedOut>
          </>
        } />

        <Route path="/incomes" element={
          <>
            <SignedIn><Layout><Incomes /></Layout></SignedIn>
            <SignedOut><RedirectToSignIn /></SignedOut>
          </>
        } />

        <Route path="/crops" element={
          <>
            <SignedIn><Layout><Crops /></Layout></SignedIn>
            <SignedOut><RedirectToSignIn /></SignedOut>
          </>
        } />

        <Route path="/reports" element={
          <>
            <SignedIn><Layout><Reports /></Layout></SignedIn>
            <SignedOut><RedirectToSignIn /></SignedOut>
          </>
        } />

        <Route path="/tasks" element={
          <>
            <SignedIn><Layout><Tasks /></Layout></SignedIn>
            <SignedOut><RedirectToSignIn /></SignedOut>
          </>
        } />

        <Route path="/daily-prices" element={
          <>
            <SignedIn><Layout><DailyPrices /></Layout></SignedIn>
            <SignedOut><RedirectToSignIn /></SignedOut>
          </>
        } />

        <Route path="/profile" element={
          <>
            <SignedIn><Layout><Profile /></Layout></SignedIn>
            <SignedOut><RedirectToSignIn /></SignedOut>
          </>
        } />

        <Route path="/about" element={
          <>
            <SignedIn><Layout><AboutProject /></Layout></SignedIn>
            <SignedOut><RedirectToSignIn /></SignedOut>
          </>
        } />

        <Route path="*" element={<NotFound />} />
      </Routes>
    </ClerkAxiosInterceptor>
  );
}
