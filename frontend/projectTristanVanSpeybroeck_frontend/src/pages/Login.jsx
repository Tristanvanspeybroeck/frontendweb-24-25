import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { FormProvider, useForm } from 'react-hook-form';
import LabelInput from '../components/UI/LabelInput';
import { Box, Button } from '@mui/material';
import { useAuth } from '../contexts/auth';
import Error from '../components/Error';

const validationRules = {
  email: {
    required: 'Email is required',
  },
  password: {
    required: 'Password is required',
  },
};

export default function Login() {
  const { error, loading, login } = useAuth();
  const navigate = useNavigate();

  const methods = useForm({
    defaultValues: {
      email: 'tristan.vanspeybroeck@student.hogent.be',
      password: '12345678',
    },
  });

  const { handleSubmit, reset } = methods;

  const handleCancel = useCallback(() => {
    reset();
  }, [reset]);

  const handleLogin = useCallback(
    async ({ email, password }) => {
      const loggedIn = await login(email, password);
      if (loggedIn) {
        navigate({
          pathname: '/tournaments',
          replace: true,
        });
      }
    },
    [login, navigate],
  );


  return (
    <FormProvider {...methods}>
      <Box >
        <form onSubmit={handleSubmit(handleLogin)}>
          <Box component='h1' >Sign in</Box>
          <Error error={error} />
          <LabelInput
            label='email'
            type='text'
            name='email'
            placeholder='your@email.com'
            validationRules={validationRules.email}
          />

          <LabelInput
            label='password'
            type='password'
            name='password'
            validationRules={validationRules.password}
          />

          <Box >
            <Box >
              <Button type='submit' disabled={loading}>
                Sign in
              </Button>

              <Button type='button' onClick={handleCancel}>
                Cancel
              </Button>
            </Box>
          </Box>
        </form>
      </Box>
    </FormProvider>
  );
}
