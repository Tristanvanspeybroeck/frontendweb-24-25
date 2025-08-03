import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { FormProvider, useForm, Controller } from 'react-hook-form';
import {
  Box,
  Button,
  Grid,
  Paper,
  TextField,
  InputAdornment
} from '@mui/material';
import { useThemeColor } from '../../contexts/Theme';
import {
  LocalizationProvider,
  DatePicker
} from '@mui/x-date-pickers';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';

const EMPTY_TOURNAMENT = {
  id: undefined,
  name: '',
  description: '',
  game: '',
  priceMoney: 0,
  date: new Date(),
};

const validationRules = {
  name: { required: 'Name is required' },
  game: { required: 'Game is required' },
  priceMoney: {
    valueAsNumber: true,
    validate: (value) =>
      value < 0 ? 'Price cannot be onder 0 euro' : true,
  },
};

export default function TournamentForm({
  tournament = EMPTY_TOURNAMENT,
  saveTournament,
}) {
  const navigate = useNavigate();
  const theme = useThemeColor();

  const methods = useForm({
    mode: 'onBlur',
    defaultValues: {
      name: tournament?.name,
      description: tournament?.description,
      game: tournament?.game,
      priceMoney: tournament?.priceMoney,
      date: tournament.date
        ? new Date(tournament.date)
        : new Date(),
    },
  });

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isValid, isSubmitting },
    reset,
  } = methods;

  const onSubmit = async (values) => {
    if (!isValid) return;

    await saveTournament({
      id: tournament?.id,
      ...values,
    }, {
      throwOnError: false,
      onSuccess: () => navigate('/mytournaments'),
    });
  };

  return (
    <FormProvider {...methods}>
      <LocalizationProvider dateAdapter={AdapterDateFns}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Box sx={{ p: 3 }}>
            <Grid container spacing={3}>
              {/* Name */}
              <Grid item xs={12} sm={6}>
                <Paper sx={{ p: 2, bgcolor: theme.palette.background.paper }}>
                  <TextField
                    {...register('name', validationRules.name)}
                    label="Name"
                    fullWidth
                    error={!!errors.name}
                    helperText={errors.name?.message}
                    data-cy="name_input"
                  />
                </Paper>
              </Grid>

              {/* Description */}
              <Grid item xs={12} sm={6}>
                <Paper sx={{ p: 2, bgcolor: theme.palette.background.paper }}>
                  <TextField
                    {...register('description')}
                    label="Description"
                    fullWidth
                    error={!!errors.description}
                    helperText={errors.description?.message}
                    data-cy="description_input"
                  />
                </Paper>
              </Grid>

              {/* Game */}
              <Grid item xs={12} sm={6}>
                <Paper sx={{ p: 2, bgcolor: theme.palette.background.paper }}>
                  <TextField
                    {...register('game', validationRules.game)}
                    label="Game"
                    fullWidth
                    error={!!errors.game}
                    helperText={errors.game?.message}
                    data-cy="game_input"
                  />
                </Paper>
              </Grid>

              {/* Price Money */}
              <Grid item xs={12} sm={6}>
                <Paper sx={{ p: 2, bgcolor: theme.palette.background.paper }}>
                  <TextField
                    {...register('priceMoney', validationRules.priceMoney)}
                    label="Price Money"
                    fullWidth
                    type="number"
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">€</InputAdornment>
                      ),
                    }}
                    error={!!errors.priceMoney}
                    helperText={errors.priceMoney?.message}
                    data-cy="priceMoney_input"
                  />
                </Paper>
              </Grid>

              {/* Date */}
              <Grid item xs={12} sm={6}>
                <Paper sx={{ p: 2, bgcolor: theme.palette.background.paper }}>
                  <Controller
                    name="date"
                    control={control}
                    rules={{ required: 'Date is required' }}
                    render={({ field }) => (
                      <DatePicker
                        {...field}
                        label="Date"
                        onChange={(newDate) => field.onChange(newDate)}
                        value={field.value}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            fullWidth
                            error={!!errors.date}
                            helperText={errors.date?.message}
                          />
                        )}
                      />
                    )}
                  />
                </Paper>
              </Grid>
            </Grid>

            <Box
              sx={{
                mt: 3,
                display: 'flex',
                justifyContent: 'flex-end',
              }}
            >
              <Button
                type="submit"
                variant="contained"
                disabled={isSubmitting}
                sx={{ mr: 2 }}
                data-cy="submit_tournament"
              >
                {tournament.id ? 'Save tournament' : 'Add tournament'}
              </Button>

              <Button
                component={Link}
                to="/mytournaments"
                variant="outlined"
                disabled={isSubmitting}
              >
                Cancel
              </Button>
            </Box>
          </Box>
        </form>
      </LocalizationProvider>
    </FormProvider>
  );
}
