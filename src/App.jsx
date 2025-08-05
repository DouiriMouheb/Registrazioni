import { useAuth } from "react-oidc-context";
import { useEffect, useState } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from 'react-hot-toast';
import LoadingScreen from "./components/LoadingScreen";
import ErrorScreen from "./components/ErrorScreen";
import LoginScreen from "./components/LoginScreen";
import Dashboard from "./components/Dashboard";
import Registrazione from "./components/Registrazione";

function App() {
  const auth = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Detect logout process
  useEffect(() => {
    const isLogoutInProgress = localStorage.getItem('logout_in_progress');
    if (isLogoutInProgress) {
      setIsLoggingOut(true);
    }

    if (!auth.isLoading && auth.isAuthenticated && isLoggingOut) {
      localStorage.removeItem('logout_in_progress');
      setIsLoggingOut(false);
    }

    if (!auth.isLoading && !auth.isAuthenticated && isLoggingOut) {
      localStorage.removeItem('logout_in_progress');
      setIsLoggingOut(false);
    }
  }, [auth.isLoading, auth.isAuthenticated, isLoggingOut]);

  // Handle OIDC callback routes
  if (window.location.pathname === "/signin-oidc") {
    // If user is already authenticated and on callback URL, redirect to dashboard
    if (auth.isAuthenticated) {
      window.location.replace('/dashboard');
      return null;
    }
    // If there's an error or the callback processing failed, redirect to login
    if (auth.error) {
      console.error("OIDC callback error:", auth.error);
      window.location.replace('/login');
      return null;
    }
    // Otherwise, let the OIDC library handle the callback
    return <LoadingScreen message="Processing login..." subtitle="Completing authentication with AWS Cognito" />;
  }

  // Handle logout callback route
  if (window.location.pathname === "/signout-oidc") {
    // Clean up any remaining logout flags
    localStorage.removeItem('logout_in_progress');
    // Redirect directly to login page
    window.location.replace('/login');
    return null;
  }

  // Redirect authenticated users from login page
  if (auth.isAuthenticated && window.location.pathname === '/login') {
    window.location.replace('/dashboard');
    return null;
  }

  // Show loading screen
  if ((auth.isLoading && !isLoggingOut) || isLoggingOut) {
    const message = isLoggingOut ? "Signing out..." : "Loading...";
    const subtitle = isLoggingOut ? "Please wait while we sign you out" : "Authenticating with AWS Cognito";
    return <LoadingScreen message={message} subtitle={subtitle} />;
  }

  if (auth.error) {
    console.error("Authentication error:", auth.error);
    return <ErrorScreen error={auth.error} />;
  }

  return (
    <>
      <Router>
        <Routes>
          <Route path="/signin-oidc" element={
            <LoadingScreen message="Processing login..." subtitle="Completing authentication with AWS Cognito" />
          } />
          <Route path="/signout-oidc" element={
            <LoadingScreen message="Signing out..." subtitle="Completing logout process" />
          } />
          <Route path="/login" element={
            auth.isAuthenticated ? <Navigate to="/" replace /> : <LoginScreen />
          } />
          <Route path="/register" element={
            auth.isAuthenticated ? <Navigate to="/" replace /> : <Registrazione />
          } />
          <Route path="/*" element={
            auth.isAuthenticated ? <Dashboard /> : <Navigate to="/login" replace />
          } />
        </Routes>
      </Router>
      <Toaster />
    </>
  );
}

export default App;
