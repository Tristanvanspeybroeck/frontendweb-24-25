import { useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { FormProvider, useForm } from 'react-hook-form';
import LabelInput from '../components/UI/LabelInput';
import { useAuth } from '../Contexts/Auth';
import { Box, Button, Typography, Alert, CircularProgress } from '@mui/material';
import { useThemeColor } from '../contexts/Theme';

export default function Register() {
  const theme = useThemeColor();
  const { error, loading, register } = useAuth();
  const navigate = useNavigate();

  const methods = useForm();
  const { getValues, handleSubmit } = methods;

  const handleCancel = useCallback(() => {
    navigate('/login');
  }, [navigate]);

  const handleRegister = useCallback(
    async ({ name, email, date, password }) => {
      const parsedDate = new Date(date);
      const birthdate = parsedDate.toISOString();

      const loggedIn = await register({ name, email, birthdate, password });

      if (loggedIn) {
        navigate({ pathname: '/', replace: true });
      }
    },
    [register, navigate],
  );

  const validationRules = useMemo(
    () => ({
      naam: { required: 'Naam is required' },
      email: { required: 'Email is required' },
      date: {
        required: 'Date is required',
        validate: (value) => {
          const selectedDate = new Date(value);
          const now = new Date();
          return selectedDate < now || 'Date must be in the past';
        },
      },
      password: {
        required: 'Password is required',
        minLength: {
          value: 12,
          message: 'Password must be at least 12 characters long',
        },
      },
      confirmPassword: {
        required: 'Password confirmation is required',
        validate: (value) => {
          const password = getValues('password');
          return password === value || 'Passwords do not match';
        },
      },
    }),
    [getValues],
  );


  return (
    <FormProvider {...methods}>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100vh',
          padding: 4,
          background: theme.palette.background.paper
        }}
      >
        <Box
          component="form"
          onSubmit={handleSubmit(handleRegister)}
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
            Register
          </Typography>

          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <LabelInput
            label="Name"
            type="text"
            name="name"
            placeholder="Your Name"
            validationRules={validationRules.naam}
            fullWidth
            margin="normal"
          />

          <LabelInput
            label="Email"
            type="text"
            name="email"
            placeholder="your@email.com"
            validationRules={validationRules.email}
            fullWidth
            margin="normal"
          />

          <LabelInput
            label="Date"
            name="date"
            type="date"
            validationRules={validationRules.date}
            data-cy="date_input"
            margin="normal"
          />

          <LabelInput
            label="Password"
            type="password"
            name="password"
            validationRules={validationRules.password}
            fullWidth
            margin="normal"
          />

          <LabelInput
            label="Confirm Password"
            type="password"
            name="confirmPassword"
            validationRules={validationRules.confirmPassword}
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
              color="primary"
              disabled={loading}
              sx={{
                minWidth: 120, color: theme.palette.text.primary, bgcolor: theme.palette.secondary.main,
                '&:hover': {
                  bgcolor: theme.palette.primary.main,
                  opacity: 0.8,
                },
              }}
            >
              {loading ? <CircularProgress size={24} data-cy='Loader' /> : 'Register'}
            </Button>

            <Button
              type="button"
              variant="outlined"
              color="secondary"
              onClick={handleCancel}
              sx={{
                minWidth: 120, borderColor: theme.palette.primary.main,
                color: theme.palette.primary.main,
                '&:hover': {
                  borderColor: theme.palette.secondary.main,
                  color: theme.palette.secondary.main,
                },
              }}
            >
              Cancel
            </Button>
          </Box>
        </Box>
      </Box>
    </FormProvider>
  );
}