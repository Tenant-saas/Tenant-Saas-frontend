import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '../../shared/hooks/useAuth.jsx';
import { ToastProvider } from '../../shared/hooks/useToast.jsx';

export default function AppProviders({ children }) {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>{children}</AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
