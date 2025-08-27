'use client';

import { useState, KeyboardEvent } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  TextField,
  DialogActions,
  Button,
  Alert,
  CircularProgress,
  Tabs,
  Tab,
} from '@mui/material';

type AuthMode = 'login' | 'register';

interface AuthProps {
  onLoginSuccess: (user: { id: number; login: string }) => void;
}

export default function AuthDialog({ onLoginSuccess }: AuthProps) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<AuthMode>('login');
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleOpen = () => {
    setLogin('');
    setPassword('');
    setError('');
    setOpen(true);
  };

  const handleClose = () => {
    if (!loading) setOpen(false);
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();

    if (!login.trim() || !password.trim()) {
      setError('Enter your login and password');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const res = await fetch(`/api/${mode}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ login, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Server error');
        return;
      }

      localStorage.setItem('user', JSON.stringify(data));
      onLoginSuccess(data);
      setOpen(false);
    } catch {
      setError('Error connecting to the server');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault(); 
      handleSubmit();
    }   
  };

  return (
    <>
      <Button variant="contained" onClick={handleOpen}>
        Login / Registration
      </Button>

      <Dialog
        open={open}
        onClose={handleClose} 
        slotProps={{
          paper: {
            sx: {
              width: { xs: '100vw', sm: '80vw', md: '60vw', lg: '45vw' },
              maxWidth: 'none',
            },
          },
        }}
      >
        <DialogTitle>Authorization</DialogTitle>

        <form onSubmit={handleSubmit}>
          <DialogContent
            sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}
          >
            <Tabs value={mode} onChange={(_, v) => setMode(v)}>
              <Tab label="Login" value="login" />
              <Tab label="Register" value="register" />
            </Tabs>

            {error && <Alert severity="error">{error}</Alert>}

            <TextField
              label="Login"
              value={login}
              onChange={(e) => setLogin(e.target.value)}
              onKeyDown={handleKeyDown}
              fullWidth
              disabled={loading}
            />
            <TextField
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={handleKeyDown}
              fullWidth
              disabled={loading}
            />
          </DialogContent>

          <DialogActions sx={{ justifyContent: 'end', paddingRight: 3 }}>
            <Button onClick={handleClose} disabled={loading}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={loading}
              startIcon={loading ? <CircularProgress size={20} /> : null}
            >
              {loading
                ? mode === 'login'
                  ? 'Login...'
                  : 'Register...'
                : mode === 'login'
                ? 'Login'
                : 'Register'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </>
  );
}
