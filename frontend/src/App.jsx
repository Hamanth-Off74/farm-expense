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
import api from './api';

function ClerkAxiosInterceptor({ children }) {
  const { getToken } = useAuth();
  
  useEffect(() => {
    const requestInterceptor = api.interceptors.request.use(async (config) => {
      try {
        const token = await getToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      } catch (err) {
        // Handle error
      }
      return config;
    });

    return () => {
      api.interceptors.request.eject(requestInterceptor);
    };
  }, [getToken]);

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
            <SignedOut><RedirectToSignIn /></SignedOut>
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
