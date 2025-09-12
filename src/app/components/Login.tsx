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
  IconButton,
  InputAdornment,
  Divider,
  Typography,
} from '@mui/material';
import { Visibility, VisibilityOff, Google } from '@mui/icons-material';
import { signIn } from 'next-auth/react';

type AuthMode = 'login' | 'register';

interface AuthProps {
  onLoginSuccess: (user: { id: number; login: string }) => void;
}

export default function AuthDialog({ onLoginSuccess }: AuthProps) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<AuthMode>('login');
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleOpen = () => {
    setLogin('');
    setPassword('');
    setConfirmPassword('');
    setError('');
    setOpen(true);
  };

  const handleClose = () => {
    if (!loading) setOpen(false);
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setError('');

    if (!login.trim() || !password.trim()) {
      setError('Enter your login and password');
      return;
    }

    if (mode === 'register' && password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);

    try {
      if (mode === 'register') {
               const res = await fetch('/api/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ login, password }),
        });

        const data = await res.json();
        if (!res.ok) {
          setError(data.error || 'Registration failed');
          return;
        }
       
        const loginRes = await signIn('credentials', {
          redirect: false,
          login,
          password,
        });

        if (loginRes?.error) {
          setError('Auto login after registration failed');
          return;
        }
      } else {
      
        const res = await signIn('credentials', {
          redirect: false,
          login,
          password,
        });

        if (res?.error) {
          setError('Invalid login or password');
          return;
        }
      }

     
      const user = { id: Date.now(), login };
      localStorage.setItem('user', JSON.stringify(user));
      onLoginSuccess(user);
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

  const handleGoogleLogin = async () => {
    try {
      await signIn('google', { callbackUrl: '/' });
    } catch (err) {
      console.error(err);
      setError('Google authentication failed');
    }
  };

  return (
    <>
      <Button variant="contained" onClick={handleOpen}>
        Login / Registration
      </Button>

      <Dialog
        open={open}
        onClose={(_, reason) => {
          if (reason === 'backdropClick' || reason === 'escapeKeyDown') {
            handleClose();
          }
        }}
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
            sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1}}
          >
            <Tabs
              value={mode}
              onChange={(_, v) => {
                setMode(v);
                setError('');
              }}
            >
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
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={handleKeyDown}
              fullWidth
              disabled={loading}
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowPassword((prev) => !prev)}
                        edge="end"
                        tabIndex={-1}
                        color="primary"
                      >
                        {showPassword ? <Visibility /> : <VisibilityOff />}
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
            />

            {mode === 'register' && (
              <TextField
                label="Confirm Password"
                type={showConfirmPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                onKeyDown={handleKeyDown}
                fullWidth
                disabled={loading}
                slotProps={{
                  input: {
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={() =>
                            setShowConfirmPassword((prev) => !prev)
                          }
                          edge="end"
                          tabIndex={-1}
                          color="primary"
                        >
                          {showConfirmPassword ? (
                            <Visibility />
                          ) : (
                            <VisibilityOff />
                          )}
                        </IconButton>
                      </InputAdornment>
                    ),
                  },
                }}
              />
            )}

            <Divider sx={{ my: 2 }}>
              <Typography variant="body2" color="text.secondary">
                OR
              </Typography>
            </Divider>

            <Button
              variant="outlined"
              startIcon={<Google />}
              onClick={handleGoogleLogin}              
              sx={{
    width: 'fit-content',
    minWidth: 'unset',
    flexWrap: 'nowrap', 
    alignSelf: 'center', 
  }}
              disabled={loading}
            >
              Login with Google
            </Button>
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
