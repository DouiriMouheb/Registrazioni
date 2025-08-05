/**
 * Dashboard Component
 * Protected main application with user data from Cognito ID mapping
 */

import { useState } from 'react';
import { User, Bell, UserPlus } from 'lucide-react';
import { useAuth } from 'react-oidc-context';
import { useSinergiaUser } from '../hooks/useSinergiaUser';
import LogoutButtons from './LogoutButtons.jsx';

const Dashboard = () => {
  const auth = useAuth();
  const { userData, loading: userLoading, error: userError, sinergiaUserId } = useSinergiaUser();
  const [activeTab, setActiveTab] = useState('profile');

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'registrazione', label: 'Registrazione', icon: UserPlus },
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'registrazione':
        return (
          <div className="space-y-6">
            <h3 className="text-2xl font-semibold text-gray-900">Registrazione</h3>
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <div className="text-center py-12">
                <UserPlus className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h4 className="text-lg font-medium text-gray-900 mb-2">Registrazione Section</h4>
                <p className="text-gray-600">This is a placeholder for the Registrazione functionality.</p>
                <p className="text-sm text-gray-500 mt-2">Content will be implemented here.</p>
              </div>
            </div>
          </div>
        );

      case 'profile':
        return (
          <div className="space-y-6">
            <h3 className="text-2xl font-semibold text-gray-900">User Profile</h3>
            
            {/* Loading State */}
            {userLoading && (
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                <div className="flex items-center gap-3 text-blue-600">
                  <div className="animate-spin w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full"></div>
                  <span className="text-lg">Loading complete user profile...</span>
                </div>
              </div>
            )}
            
            {/* Error State */}
            {userError && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                  <h4 className="text-red-800 font-medium">Failed to load user data</h4>
                </div>
                <p className="text-red-700 text-sm mt-1">{userError}</p>
              </div>
            )}

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              {/* AWS Cognito Information */}
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  AWS Cognito Profile
                </h4>
                <div className="space-y-4">
                  <div className="grid grid-cols-1 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-500 mb-1">Full Name</label>
                      <div className="text-gray-900 font-medium">{auth.user?.profile?.name || 'Not provided'}</div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-500 mb-1">Email Address</label>
                      <div className="text-gray-900">{auth.user?.profile?.email || 'Not provided'}</div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-500 mb-1">Email Verification</label>
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                        auth.user?.profile?.email_verified 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {auth.user?.profile?.email_verified ? '✓ Verified' : '✗ Not Verified'}
                      </span>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-500 mb-1">Cognito User ID</label>
                      <div className="text-gray-700 font-mono text-sm bg-gray-50 p-2 rounded border">
                        {auth.user?.profile?.sub || 'Not available'}
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-500 mb-1">Username</label>
                      <div className="text-gray-900">{auth.user?.profile?.preferred_username || 'Not provided'}</div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-500 mb-1">Profile Picture</label>
                      <div className="flex items-center gap-3">
                        {auth.user?.profile?.picture ? (
                          <img src={auth.user.profile.picture} alt="Profile" className="w-12 h-12 rounded-full border-2 border-gray-200" />
                        ) : (
                          <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center">
                            <User size={24} className="text-gray-500" />
                          </div>
                        )}
                        <span className="text-sm text-gray-600">
                          {auth.user?.profile?.picture ? 'Available' : 'No picture set'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Internal System Information */}
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  Internal System Profile
                </h4>
                
                {userData?.data ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 gap-3">
                      <div>
                        <label className="block text-sm font-medium text-gray-500 mb-1">Internal User ID</label>
                        <div className="text-gray-900 font-mono text-sm bg-green-50 p-2 rounded border border-green-200">
                          {userData.data.id}
                        </div>
                      </div>
                      
                      {/* Display all available user data fields dynamically */}
                      {Object.entries(userData.data).map(([key, value]) => {
                        // Skip ID as it's already shown above
                        if (key === 'id') return null;
                        
                        // Format the key for display
                        const formatKey = (key) => {
                          return key
                            .replace(/([A-Z])/g, ' $1')
                            .replace(/^./, str => str.toUpperCase())
                            .replace(/_/g, ' ')
                            .replace(/\b\w/g, l => l.toUpperCase());
                        };

                        // Handle different value types
                        const formatValue = (value) => {
                          if (value === null || value === undefined) {
                            return <span className="text-gray-400 italic">Not provided</span>;
                          }
                          if (typeof value === 'boolean') {
                            return (
                              <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                                value ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                              }`}>
                                {value ? '✓ Yes' : '✗ No'}
                              </span>
                            );
                          }
                          if (typeof value === 'object') {
                            return <span className="text-gray-600 font-mono text-sm">{JSON.stringify(value)}</span>;
                          }
                          if (typeof value === 'string' && value.length > 50) {
                            return (
                              <div className="text-gray-900 bg-gray-50 p-2 rounded border text-sm">
                                {value}
                              </div>
                            );
                          }
                          return <span className="text-gray-900">{String(value)}</span>;
                        };

                        return (
                          <div key={key}>
                            <label className="block text-sm font-medium text-gray-500 mb-1">
                              {formatKey(key)}
                            </label>
                            <div>{formatValue(value)}</div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : !userLoading && (
                  <div className="text-center py-8">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <User size={32} className="text-gray-400" />
                    </div>
                    <p className="text-gray-500">No internal system data available</p>
                    <p className="text-sm text-gray-400 mt-1">Data will appear here once loaded from the backend API</p>
                  </div>
                )}
              </div>
            </div>

            {/* Additional Information */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                Session Information
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Authentication Time</label>
                  <div className="text-gray-900 text-sm">
                    {auth.user?.profile?.auth_time 
                      ? new Date(auth.user.profile.auth_time * 1000).toLocaleString()
                      : 'Not available'}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Token Expiry</label>
                  <div className="text-gray-900 text-sm">
                    {auth.user?.expires_at 
                      ? new Date(auth.user.expires_at * 1000).toLocaleString()
                      : 'Not available'}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Session Status</label>
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    ✓ Active
                  </span>
                </div>
              </div>
            </div>

            {/* Raw Data Debug Section (for development) */}
            {userData && (
              <div className="bg-gray-50 p-6 rounded-xl border border-gray-200">
                <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <div className="w-2 h-2 bg-gray-500 rounded-full"></div>
                  Raw Data (Debug)
                </h4>
                <details className="cursor-pointer">
                  <summary className="text-sm font-medium text-gray-700 hover:text-gray-900">
                    View complete user data object
                  </summary>
                  <pre className="mt-3 p-4 bg-white rounded border text-xs overflow-auto max-h-64 text-gray-700">
                    {JSON.stringify(userData, null, 2)}
                  </pre>
                </details>
              </div>
            )}
          </div>
        );

      default:
        return <div className="text-gray-600">Select a tab</div>;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div>
              <h1 className="text-xl font-semibold text-gray-900">Secure Dashboard</h1>
            </div>
            <div className="flex items-center gap-4">
              <button className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors">
                <Bell size={20} />
              </button>
              <LogoutButtons variant="icon" showText={false} />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 bg-white shadow-sm min-h-[calc(100vh-4rem)]">
          <div className="p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                {auth.user?.profile?.picture ? (
                  <img src={auth.user.profile.picture} alt="User Avatar" className="w-10 h-10 rounded-full" />
                ) : (
                  <User size={24} className="text-gray-600" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-medium text-gray-900 truncate">
                  {userData?.data?.deS_NOME && userData?.data?.deS_COGNOME
                    ? `${userData.data.deS_NOME} ${userData.data.deS_COGNOME}`
                    : auth.user?.profile?.name || 'User'}
                </h4>
                <p className="text-xs text-gray-500 truncate">{auth.user?.profile?.email}</p>
                {sinergiaUserId && (
                  <p className="text-xs text-blue-600 truncate">ID: {sinergiaUserId}</p>
                )}
              </div>
            </div>

            <nav className="space-y-1">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                      activeTab === tab.id
                        ? 'bg-blue-50 text-blue-700'
                        : 'text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <Icon size={20} />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="mt-6 pt-6 border-t border-gray-200">
              <LogoutButtons variant="menu" />
            </div>
          </div>
        </aside>

        {/* Main Panel */}
        <main className="flex-1 p-6">
          <div className="max-w-6xl mx-auto">
            {renderTabContent()}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
