import { BrowserRouter } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { ToastProvider } from './ToastContext';
import { AppRoutes } from './routes';

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <ToastProvider>
          <AppRoutes />
        </ToastProvider>
      </BrowserRouter>
    </MotionConfig>
  );
}
