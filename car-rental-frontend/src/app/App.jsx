import { BrowserRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from '../services/store';
import { MotionConfig } from 'motion/react';
import { ToastProvider } from './ToastContext';
import { AppRoutes } from './routes';
import { SessionGate } from './SessionGate';

export function App() {
  return (
    <Provider store={store}>
      <MotionConfig reducedMotion="user">
        <BrowserRouter>
          <ToastProvider>
            <SessionGate>
              <AppRoutes />
            </SessionGate>
          </ToastProvider>
        </BrowserRouter>
      </MotionConfig>
    </Provider>
  );
}
