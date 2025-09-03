
import { createReducer } from "@reduxjs/toolkit";

const initialState = {
  isAuthenticated: false,
  user: null,
  loading: false,
  error: null,
  loaded: false, 
};

export const userReducer = createReducer(initialState, (builder) => {
  builder
    // Loading current user
    .addCase("LoadUserRequest", (state) => {
      state.loading = true;
      state.loaded = false; 
      state.error = null;
    })
    .addCase("LoadUserSuccess", (state, action) => {
      state.isAuthenticated = true;
      state.loading = false;
      state.user = action.payload || {};
      state.loaded = true;
      state.error = null;
    })
    .addCase("LoadUserFail", (state, action) => {
      state.isAuthenticated = false;
      state.loading = false;
      state.user = null;
      state.loaded = true;
      state.error = action.payload;
    })

    // Logout
    .addCase("LogoutSuccess", (state) => {
      state.isAuthenticated = false;
      state.user = null;
      state.loading = false;
      state.loaded = true;
      state.error = null;
    })
    .addCase("LogoutFail", (state, action) => {
      state.error = action.payload;
    })

    // Clear errors
    .addCase("clearErrors", (state) => {
      state.error = null;
    });
});
