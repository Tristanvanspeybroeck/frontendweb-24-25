import { useCallback } from 'react';
import { useNavigate, useLocation,Link } from 'react-router-dom';
import { FormProvider, useForm } from 'react-hook-form';
import LabelInput from '../components/UI/LabelInput';
import { useAuth } from '../contexts/Auth';
import Error from '../components/Error';
import { Box, Button, Typography, CircularProgress } from '@mui/material';
import { useThemeColor } from '../contexts/Theme';

const validationRules = {
  email: {
    required: 'Email is required',
  },
  password: {
    required: 'Password is required',
  },
};

export default function Login() {
  const { search } = useLocation();
  const { error, loading, login } = useAuth();
  const navigate = useNavigate();

  const theme = useThemeColor();

  const methods = useForm({
    defaultValues: {
      email: 'tristan.vanspeybroeck@student.hogent.be',
      password: '12345678',
    },
  });
  const { handleSubmit } = methods;

  const handleLogin = useCallback(
    async ({ email, password }) => {
      const loggedIn = await login(email, password);
      if (loggedIn) {
        const params = new URLSearchParams(search);
        navigate({
          pathname: params.get('redirect') || '/',
          replace: true,
        });
      }
    },
    [login, navigate, search],
  );

  return (
    <FormProvider {...methods}>
      <Box data-cy='Box'
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100vh',
          padding: 4,
          backgroundColor: theme.palette.background.paper,

        }}
      >
        <Box
          component="form"
          onSubmit={handleSubmit(handleLogin)}
          sx={{
            maxWidth: 400,
            width: '100%',
            padding: 4,
            border: '1px solid #ccc',
            borderRadius: 2,
            boxShadow: 2,
            backgroundColor: theme.palette.background.default,
          }}
        >
          <Typography variant="h4" align="center" gutterBottom sx={{ color: theme.palette.primary.main }}>
            Sign In
          </Typography>
          <Error error={error} />
          <LabelInput
            label="Email"
            type="text"
            name="email"
            placeholder="your@email.com"
            validationRules={validationRules.email}
            data-cy="email_input"
            fullWidth
            margin="normal"
          />

          <LabelInput
            label="Password"
            type="password"
            name="password"
            validationRules={validationRules.password}
            data-cy="password_input"
            fullWidth
            margin="normal"
          />

          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              mt: 3,
            }}
          >
            <Button
              type="submit"
              variant="contained"
              disabled={loading}
              data-cy="submit_btn"
              sx={{ minWidth: 120, color: theme.palette.text.primary, bgcolor: theme.palette.secondary.main, }}
            >
              {loading ? <CircularProgress size={24} data-cy='loader' /> : 'Sign In'}
            </Button>
            <Button
              disabled={loading}
              component={Link}
              to='/register'
              sx={{ minWidth: 120, color: theme.palette.secondary.main, borderColor: theme.palette.secondary.main, }}
            >
              Register
            </Button>
          </Box>
        </Box>
      </Box>
    </FormProvider>);
}
