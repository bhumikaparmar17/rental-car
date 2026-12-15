import { configureStore } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';
import { api } from './api';
import { authReducer } from './authSlice';

// Another account must never see what was loaded for the previous one
const clearCacheOnAccountChange = (store) => (next) => (action) => {
  const before = store.getState().auth.user?.id;
  const result = next(action);
  if (before && before !== store.getState().auth.user?.id) {
    store.dispatch(api.util.resetApiState());
  }
  return result;
};

export const store = configureStore({
  reducer: { auth: authReducer, [api.reducerPath]: api.reducer },
  middleware: (getDefault) =>
    getDefault({
      // Upload requests carry File objects, which are not plain data
      serializableCheck: { ignoredActionPaths: ['meta.arg.originalArgs', 'meta.baseQueryMeta'] },
    }).concat(api.middleware, clearCacheOnAccountChange),
  devTools: import.meta.env.DEV,
});

// Reload on window focus and reconnect
setupListeners(store.dispatch);
