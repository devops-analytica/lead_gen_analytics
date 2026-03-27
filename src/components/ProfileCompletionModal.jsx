import { useState } from 'react';
import { apiRequest } from '../utils/api';

const ProfileCompletionModal = ({ user, missingFields, onComplete }) => {
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    company_name: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const showFirstName = missingFields.includes('first_name');
  const showLastName = missingFields.includes('last_name');
  const showCompany = missingFields.includes('company_name');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validate only shown fields
    if (showFirstName && !formData.first_name.trim()) {
      setError('First name is required');
      return;
    }
    if (showLastName && !formData.last_name.trim()) {
      setError('Last name is required');
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = { user_id: user.id };
      if (showFirstName) payload.first_name = formData.first_name.trim();
      if (showLastName) payload.last_name = formData.last_name.trim();
      if (showCompany) payload.company_name = formData.company_name.trim() || null;

      await apiRequest('/profile/complete', {
        method: 'PATCH',
        body: JSON.stringify(payload)
      });

      onComplete({
        first_name: showFirstName ? formData.first_name.trim() : user.first_name,
        last_name: showLastName ? formData.last_name.trim() : user.last_name,
        company_name: showCompany ? formData.company_name.trim() : user.company_name,
      });
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-card border border-border rounded-xl shadow-xl w-full max-w-md p-6">
        <h2 className="text-xl font-bold text-foreground mb-1">Complete your profile</h2>
        <p className="text-sm text-muted-foreground mb-6">
          Please fill in the details below to continue.
        </p>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-100 border border-red-300 text-red-800 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {(showFirstName || showLastName) && (
            <div className="grid grid-cols-2 gap-3">
              {showFirstName && (
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">
                    First Name <span className="text-destructive">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="John"
                    value={formData.first_name}
                    onChange={(e) => setFormData(p => ({ ...p, first_name: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg border border-input bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
              )}
              {showLastName && (
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Last Name <span className="text-destructive">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="Doe"
                    value={formData.last_name}
                    onChange={(e) => setFormData(p => ({ ...p, last_name: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg border border-input bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
              )}
            </div>
          )}

          {showCompany && (
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">
                Company Name <span className="text-muted-foreground text-xs">(Optional)</span>
              </label>
              <input
                type="text"
                placeholder="Your Company"
                value={formData.company_name}
                onChange={(e) => setFormData(p => ({ ...p, company_name: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-input bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-2.5 px-4 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isSubmitting ? 'Saving...' : 'Save & Continue'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ProfileCompletionModal;
