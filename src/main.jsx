import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import { supabase } from './services/supabase';
import './styles/index.css';

createRoot(document.getElementById('root')).render(
  supabase
    ? <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '')}><AuthProvider><App /></AuthProvider></BrowserRouter>
    : <p className="card">Add your Supabase URL and key to .env, then restart the dev server.</p>
);