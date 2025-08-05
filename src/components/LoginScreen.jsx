/**
 import { useAuth } from "react-oidc-context";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";

const LoginScreen = () => {
  const auth = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (auth.isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [auth.isAuthenticated, navigate]);

  const handleSignIn = async () => {
    try {
      await auth.signinRedirect();
    } catch (error) {
      console.error("Sign in error:", error);
    }
  };en Component
 * User authentication entry point
 */

import { LogIn, Shield, Users, Zap } from 'lucide-react';
import { useAuth } from 'react-oidc-context';

const LoginScreen = () => {
  const auth = useAuth();

  const handleSignIn = async () => {
    try {
      await auth.signinRedirect();
    } catch (error) {
      console.error('Login error:', error);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="grid md:grid-cols-2 max-w-4xl w-full bg-white rounded-2xl shadow-2xl overflow-hidden">
        {/* Login Content */}
        <div className="p-12 flex flex-col justify-center">
          {/* Logo/Brand Section */}
          <div className="text-center mb-8">
            <div className="flex justify-center mb-4">
              <Shield size={48} className="text-blue-600" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Secure Access</h1>
            <p className="text-gray-600">
              Sign in to access your secure dashboard
            </p>
          </div>

          {/* Features Section */}
          <div className="space-y-4 mb-8">
            <div className="flex items-center gap-3 text-gray-700">
              <Shield className="text-blue-600" size={24} />
              <span>Enterprise Security</span>
            </div>
            <div className="flex items-center gap-3 text-gray-700">
              <Users className="text-blue-600" size={24} />
              <span>User Management</span>
            </div>
            <div className="flex items-center gap-3 text-gray-700">
              <Zap className="text-blue-600" size={24} />
              <span>Fast & Reliable</span>
            </div>
          </div>

          {/* Login Button */}
          <div className="mb-6">
            <button
              onClick={handleSignIn}
              disabled={auth.isLoading}
              className="w-full inline-flex items-center justify-center gap-3 px-6 py-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all duration-200 transform hover:-translate-y-0.5 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              {auth.isLoading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Signing In...
                </>
              ) : (
                <>
                  <LogIn size={20} />
                  Sign In with AWS Cognito
                </>
              )}
            </button>
          </div>

          {/* Error Display */}
          {auth.error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-700 text-sm">{auth.error.message || 'Authentication failed'}</p>
            </div>
          )}

          {/* Help Text */}
          <div className="text-center">
            <p className="text-sm text-gray-500 mb-4">
              You will be redirected to AWS Cognito for secure authentication.
              Please use your organization credentials.
            </p>
            
            {/* Registration Link */}
            <div className="pt-4 border-t border-gray-200">
              <p className="text-sm text-gray-600">
                Don't have an account?{' '}
                <a 
                  href="/register" 
                  className="font-medium text-blue-600 hover:text-blue-500 transition-colors underline"
                >
                  Create one here
                </a>
              </p>
            </div>
          </div>
        </div>

        {/* Side Panel */}
        <div className="bg-gradient-to-br from-blue-600 to-blue-800 text-white p-12 flex flex-col justify-center">
          <div>
            <h3 className="text-2xl font-bold mb-4">Welcome Back</h3>
            <p className="text-blue-100 mb-8">
              Access your secure dashboard with enterprise-grade authentication 
              powered by AWS Cognito.
            </p>
            <ul className="space-y-3">
              <li className="flex items-start gap-3">
                <span className="text-blue-200 font-semibold">✓</span>
                <span className="text-blue-100">Secure multi-factor authentication</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-blue-200 font-semibold">✓</span>
                <span className="text-blue-100">Single sign-on (SSO) support</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-blue-200 font-semibold">✓</span>
                <span className="text-blue-100">Industry-standard security</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-blue-200 font-semibold">✓</span>
                <span className="text-blue-100">Seamless user experience</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginScreen;
