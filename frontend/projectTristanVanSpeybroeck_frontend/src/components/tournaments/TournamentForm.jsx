import { useNavigate, Link } from 'react-router-dom';
import { FormProvider, useForm, Controller } from 'react-hook-form';
import {
  Box,
  Button,
  Stack,
  Card,
} from '@mui/material';
import { useThemeColor } from '../../contexts/Theme';
import LabelInput from '../UI/LabelInput';

const EMPTY_TOURNAMENT = {
  id: undefined,
  name: '',
  description: '',
  game: '',
  priceMoney: 0,
  date: undefined,
};

const toDateInputString = (date) => {
  if (!date) return null;

  if (!(date instanceof Date)) {
    date = new Date(date);
  }

  const tzOffset = date.getTimezoneOffset(); // in minuten
  const localDate = new Date(date.getTime() - tzOffset * 60000);

  return localDate.toISOString().substring(0, 16);
};

const getValidationRules = (tournament) => ({
  name: { required: 'Name is required' },
  game: { required: 'Game is required' },
  priceMoney: {
    valueAsNumber: true,
    validate: (value) =>
      value < 0 ? 'Price cannot be under 0 euro' : true,
  },
  date: {
    required: 'Date is required',
    validate: (value) => {
      const now = new Date();
      const inputDate = new Date(value);
      const isEdit = !!tournament?.id;

      return isEdit || inputDate > now
        ? true
        : 'Date must be in the future';
    },
  },
});


export default function TournamentForm({
  tournament = EMPTY_TOURNAMENT,
  saveTournament,
}) {
  const navigate = useNavigate();
  const theme = useThemeColor();
  const validationRules = getValidationRules(tournament)

  const methods = useForm({
    mode: 'onBlur',
    defaultValues: {
      name: tournament?.name,
      description: tournament?.description,
      game: tournament?.game,
      priceMoney: tournament?.priceMoney,
      date: toDateInputString(tournament.date)
    },
  });

  const {
    handleSubmit,
    formState: { isValid, isSubmitting },
  } = methods;

  const onSubmit = async (values) => {
    if (!isValid) return;
    if (isNaN(values.priceMoney)) {
      methods.setValue('priceMoney', 0);
      values.priceMoney = 0;
    }
    await saveTournament({
      id: tournament?.id,
      ...values,
    }, {
      throwOnError: false,
      onSuccess: () => navigate('/mytournaments'),
    });
  };

  return (
    <FormProvider {...methods} >
      <Card component='form' onSubmit={handleSubmit(onSubmit)}
        sx={{
          maxWidth: 400,
          width: '100%',
          padding: 4,
          border: '1px solid #ccc',
          borderRadius: 2,
          boxShadow: 2,
          backgroundColor: theme.palette.background.default,
        }}>
        <Box sx={{ p: 2 }} >
          <Stack
            direction="column"
            spacing={2}
            sx={{
              justifyContent: "space-between",
            }}>
            {/* Name */}
            <LabelInput
              label="Name"
              name="name"
              type="string"
              validationRules={validationRules.name}
              data-cy="name_input"
            />

            {/* Description */}
            <LabelInput
              label="Description"
              name="description"
              type="string"
              data-cy="description_input"
            />

            {/* Game */}
            <LabelInput
              label="Game"
              name="game"
              type="string"
              validationRules={validationRules.game}
              data-cy="game_input"
            />

            {/* Price Money */}
            <LabelInput
              label="Price money"
              name="priceMoney"
              type="number"
              validationRules={validationRules.priceMoney}
              data-cy="priceMoney_input"
            />

            {/* Date */}
            <LabelInput
              label="Date"
              name="date"
              type="datetime-local"
              validationRules={validationRules.date}
              data-cy="date_input"
            />
          </Stack>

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
              data-cy="submit_tournament"
              sx={{
                mr: 2,
                bgcolor: theme.palette.secondary.main,
                color: theme.palette.text.primary,

                '&:hover': {
                  bgcolor: theme.palette.primary.main,
                  opacity: 0.8,
                },
              }}
            >
              {tournament.id ? 'Save tournament' : 'Add tournament'}
            </Button>

            <Button
              component={Link}
              to="/mytournaments"
              variant="outlined"
              disabled={isSubmitting}
              data-cy="cancel_tournament_btn"
              sx={{
                borderColor: theme.palette.primary.main,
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
      </Card>
    </FormProvider>
  );
}
