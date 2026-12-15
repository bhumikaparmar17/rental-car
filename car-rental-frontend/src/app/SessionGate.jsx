import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { api } from '../services/api';
import { getAuthToken } from '../services/authToken';
import { useToast } from './ToastContext';

// Holds the routes back until the server says who is signed in, so protected
// pages do not redirect to the login screen on a reload.
export function SessionGate({ children }) {
  const { showToast } = useToast();
  const [ready, setReady] = useState(false);
  const dispatch = useDispatch();

  useEffect(() => {
    if (!getAuthToken()) {
      setReady(true);
      return;
    }
    dispatch(api.endpoints.getSession.initiate())
      .unwrap()
      // 401 only means nobody is signed in
      .catch((error) => error.status !== 401 && showToast(error.message, 'error'))
      .finally(() => setReady(true));
  }, [dispatch, showToast]);

  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-ivory" role="status">
        <Loader2 className="w-6 h-6 animate-spin text-gold-dark" />
        <span className="sr-only">Loading</span>
      </div>
    );
  }

  return children;
}
