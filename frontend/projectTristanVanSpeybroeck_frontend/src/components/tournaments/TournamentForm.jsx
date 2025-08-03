import { useNavigate, Link } from 'react-router-dom';
import { FormProvider, useForm, Controller } from 'react-hook-form';
import {
  Box,
  Button,
  Grid,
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
  // ISO String without the trailing 'Z' is fine 🙄
  // (toISOString returns something like 2020-12-05T14:15:74Z,
  // datetime-local HTML5 input elements expect 2020-12-05T14:15:74, without the (timezone) Z)
  //
  // the best thing about standards is that we have so many to chose from!
  if (!date) return null;
  if (typeof date !== Object) {
    date = new Date(date);
  }
  let asString = date.toISOString();
  return asString.substring(0, asString.indexOf('T'));
};

const validationRules = {
  name: { required: 'Name is required' },
  game: { required: 'Game is required' },
  priceMoney: {
    valueAsNumber: true,
    validate: (value) =>
      value < 0 ? 'Price cannot be under 0 euro' : true,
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
      date: toDateInputString(tournament.date)
    },
  });

  const {
    handleSubmit,
    formState: { isValid, isSubmitting },
  } = methods;

  const onSubmit = async (values) => {
    if (!isValid) return;

    const { date, ...rest } = values;

    const isoDate = date.toISOString()

    await saveTournament({
      id: tournament?.id,
      ...values,
      date: isoDate
    }, {
      throwOnError: false,
      onSuccess: () => navigate('/mytournaments'),
    });
  };

  return (
    <FormProvider {...methods} >
      <form onSubmit={handleSubmit(onSubmit)}>
        <Box sx={{ p: 3 }} >
          <Grid container spacing={3}>
            {/* Name */}
            <Grid >
              <LabelInput
                label="Name"
                name="name"
                type="string"
                validationRules={validationRules.name}
                data-cy="name_input"
              />
            </Grid>

            {/* Description */}
            <Grid >
              <LabelInput
                label="Description"
                name="description"
                type="string"
                data-cy="description_input"
              />
            </Grid>

            {/* Game */}
            <Grid >
              <LabelInput
                label="Game"
                name="game"
                type="string"
                validationRules={validationRules.game}
                data-cy="game_input"
              />
            </Grid>

            {/* Price Money */}
            <Grid >
              <LabelInput
                label="Price money"
                name="priceMoney"
                type="number"
                validationRules={validationRules.priceMoney}
                data-cy="priceMoney_input"
              />
            </Grid>

            {/* Date */}
            <Grid >
              <LabelInput
                label="Date"
                name="date"
                type="date"
                validationRules={validationRules.priceMoney}
                data-cy="date_input"
              />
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
      </form>
    </FormProvider>
  );
}
