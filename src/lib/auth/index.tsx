import { create } from 'zustand';

import { createSelectors } from '../utils';
import { hasStoredPassword, removeStoredPassword } from '../password-utils';

// We no longer need token types since we're using password-only auth
interface AuthState {
  status: 'idle' | 'signOut' | 'signIn';
  signIn: () => void;
  signOut: () => void;
  hydrate: () => void;
}

const _useAuth = create<AuthState>((set, get) => ({
  status: 'idle',
  signIn: () => {
    set({ status: 'signIn' });
  },
  signOut: () => {
    removeStoredPassword();
    set({ status: 'signOut' });
  },
  hydrate: () => {
    try {
      // Check if there's a stored password to determine auth state
      const hasPassword = hasStoredPassword();
      if (hasPassword) {
        get().signIn();
      } else {
        get().signOut();
      }
    } catch (e) {
      // only to remove eslint error, handle the error properly
      console.error(e);
      // catch error here
      // Maybe sign_out user!
    }
  },
}));

export const useAuth = createSelectors(_useAuth);

export const signOut = () => _useAuth.getState().signOut();
export const signIn = () => _useAuth.getState().signIn();
export const hydrateAuth = () => _useAuth.getState().hydrate();
