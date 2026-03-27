import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ProfileCompletionModal from './ProfileCompletionModal';
import { apiRequest } from '../utils/api';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading, user, login } = useAuth();
  const [profileChecked, setProfileChecked] = useState(false);
  const [missingFields, setMissingFields] = useState([]);

  // Email login stores user_id, Google login stores id
  const userId = user?.id || user?.user_id;

  useEffect(() => {
    if (!isAuthenticated || !userId) return;

    const checkProfile = async () => {
      try {
        const profile = await apiRequest(`/profile/${userId}`);

        // Only add fields that are actually null/empty
        const missing = [];
        if (!profile.first_name) missing.push('first_name');
        if (!profile.last_name) missing.push('last_name');
        if (!profile.company_name) missing.push('company_name');

        // Show modal if first login OR any fields are missing
        const shouldShowModal = profile.is_first_time_login || missing.length > 0;
        setMissingFields(shouldShowModal ? missing : []);
      } catch {
        // Don't block the user if the check fails
      } finally {
        setProfileChecked(true);
      }
    };

    checkProfile();
  }, [isAuthenticated, userId]);

  const handleProfileComplete = (updatedFields) => {
    const updatedUser = { ...user, ...updatedFields };
    const token = localStorage.getItem('access_token');
    login(updatedUser, token);
    setMissingFields([]);
    window.location.reload();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/authentication-login" replace />;
  }

  return (
    <>
      {isAuthenticated && profileChecked && missingFields.length > 0 && (
        <ProfileCompletionModal
          user={{ ...user, id: userId }}
          missingFields={missingFields}
          onComplete={handleProfileComplete}
        />
      )}
      {children}
    </>
  );
};

export default ProtectedRoute;
