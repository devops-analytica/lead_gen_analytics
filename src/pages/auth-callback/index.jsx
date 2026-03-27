import { useEffect, useState } from 'react';
import { supabase } from '../../utils/supabase';
import { useAuth } from '../../context/AuthContext';


const AuthCallback = () => {
  const { login } = useAuth();
  const [errorMsg, setErrorMsg] = useState(null);

  useEffect(() => {
    // Check if Supabase returned an error in the URL
    const params = new URLSearchParams(window.location.search);
    const error = params.get('error');
    const errorDescription = params.get('error_description');

    if (error) {
      setErrorMsg(errorDescription?.replace(/\+/g, ' ') || 'Authentication failed.');
      return;
    }

    handleLogin();
  }, []);

  const handleLogin = async () => {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      setErrorMsg('Could not retrieve user. Please try again.');
      return;
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('is_approved')
      .eq('id', user.id)
      .single();

    if (!profile || !profile.is_approved) {
      alert('Signup successful. Waiting for admin approval.');
      await supabase.auth.signOut();
      window.location.href = '/authentication-login';
      return;
    }

    const { data: { session } } = await supabase.auth.getSession();
    login(
      {
        id: user.id,
        email: user.email,
        first_name: user.first_name,
        last_name: user.last_name,
      },
      session.access_token
    );
    window.location.href = '/';
  };

  if (errorMsg) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <div className="bg-red-100 border border-red-300 text-red-800 rounded-lg p-6 mb-4">
            <p className="font-semibold mb-1">Authentication Error</p>
            <p className="text-sm">{errorMsg}</p>
          </div>
          <button
            onClick={() => window.location.href = '/authentication-login'}
            className="text-primary hover:underline text-sm"
          >
            Back to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
        <p className="text-muted-foreground text-sm">Verifying your account...</p>
      </div>
    </div>
  );
};

export default AuthCallback;
