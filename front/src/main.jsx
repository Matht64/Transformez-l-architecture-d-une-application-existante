import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { getStoredToken } from './lib/token';
import { useAuthStore } from './store/authStore';
import './index.css';

// Bootstrap auth : un token persisté en localStorage → vérifier la session.
// En cas de 401, purgeSession() met le token à null et AuthGuard redirige vers /login.
if (getStoredToken()) {
  useAuthStore.getState().fetchMe();
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
);