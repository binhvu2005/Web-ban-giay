// src/store/reducers/accountsSlice.ts
import { createSlice, PayloadAction, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';
import bcrypt from 'bcryptjs-react';

// Define types for the account and state
interface Account {
  id: number;
  nameAccount: string;
  email: string;
  password: string;
  lock: string;
  status: number;
  img: string;
  cart: any[];
  address: string;
}

interface AccountsState {
  accounts: Account[];
  currentUser: Account | null;
  loading: boolean;
  error: string | null;
}

// Initial state
const initialState: AccountsState = {
  accounts: [],
  currentUser: null,
  loading: false,
  error: null,
};

// Thunk to fetch accounts
export const fetchAccounts = createAsyncThunk<Account[]>(
  'accounts/fetchAccounts',
  async () => {
    try {
      const response = await axios.get('http://localhost:5000/accounts');
      return response.data;
    } catch (error) {
      console.error('Failed to fetch accounts:', error);
      throw error;
    }
  }
);

// Slice definition
const accountsSlice = createSlice({
  name: 'accounts',
  initialState,
  reducers: {
    loginUser: (state, action: PayloadAction<{ email: string; password: string }>) => {
      const { email, password } = action.payload;
      
      // Find user by email
      const user = state.accounts.find(account => account.email === email);

      if (user && bcrypt.compareSync(password, user.password)) {
        if (user.lock === 'open') {
          // Update status of logged-in user
          state.accounts = state.accounts.map(account =>
            account.email === email ? { ...account, status: 1 } : account
          );
          state.currentUser = { ...user, status: 1 };
        } else {
          state.currentUser = null; 
        }
      } else {
        state.currentUser = null; 
      }
    },
    logoutUser: (state) => {
      state.accounts = state.accounts.map(account => ({ ...account, status: 0 }));
      state.currentUser = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAccounts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAccounts.fulfilled, (state, action: PayloadAction<Account[]>) => {
        state.accounts = action.payload;
        state.loading = false;
      })
      .addCase(fetchAccounts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch accounts';
      });
  },
});

// Export actions and reducer
export const { loginUser, logoutUser } = accountsSlice.actions;
export default accountsSlice.reducer;
