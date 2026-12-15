// Who is signed in, as reported by the backend. Held in memory only: a page reload
// asks the server again, so the role can never be changed from the browser.
import { createSelector, createSlice, isAnyOf } from '@reduxjs/toolkit';
import { api, sessionExpired } from './api';

const { getSession, login, register, updateProfile, logout } = api.endpoints;

const authSlice = createSlice({
  name: 'auth',
  initialState: { user: null },
  reducers: {},
  extraReducers: (builder) => {
    const signedOut = (state) => {
      state.user = null;
    };
    builder
      .addCase(sessionExpired, signedOut)
      .addMatcher(logout.matchFulfilled, signedOut)
      // 401 on logout: the cookie was already gone
      .addMatcher(
        (action) => logout.matchRejected(action) && action.payload?.status === 401,
        signedOut
      )
      .addMatcher(
        isAnyOf(
          getSession.matchFulfilled,
          login.matchFulfilled,
          register.matchFulfilled,
          updateProfile.matchFulfilled
        ),
        (state, action) => {
          state.user = action.payload.user;
        }
      );
  },
});

export const authReducer = authSlice.reducer;

export const selectUser = (state) => state.auth.user;

export const selectSession = createSelector(selectUser, (user) => ({
  role: user ? user.role.toLowerCase() : null,
  userId: user?.id ?? null,
}));

// The signed-in user's own record, in the shape the forms expect
export const selectProfile = createSelector(selectUser, (user) => ({
  id: user?.id,
  name: user?.name || '',
  email: user?.email || '',
  phone: user?.phone || '',
  address: user?.address || '',
}));
