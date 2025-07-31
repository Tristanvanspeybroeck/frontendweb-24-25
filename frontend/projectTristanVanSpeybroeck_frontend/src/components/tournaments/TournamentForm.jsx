import { useNavigate, Link } from 'react-router-dom';
import { FormProvider, useForm } from 'react-hook-form';
import { Box, Button, Grid, Paper } from '@mui/material';
import { useThemeColor } from '../../Contexts/theme';

const EMPTY_TOURNAMENT = {
  id: undefined,
  name: '',
  description: '',
  game: undefined,
  priceMoney: undefined,
  date: new Date(),
};

const toDateInputString = (date) => {
  if (!date) return null;
  if (typeof date !== Object) {
    date = new Date(date);
  }
  let asString = date.toISOString();
  return asString.substring(0, asString.indexOf('T'));
};

const validationRules = {
  name: {
    required: 'Name is required',
  },
  game: {
    required: 'Game is required',
  },
  priceMoney: {
    valueAsNumber: true,
    validate: (value) => {
      if (value < 0) return 'Price can not be under 0 euro';
      return null;
    },
  },
};

export default function TournamntForm({tournament = EMPTY_TOURNAMENT, saveTournament }) {
  const navigate = useNavigate();
  // const theme = useThemeColor();

  const { register, handleSubmit, formState: { errors, isValid }, reset } = useForm({
    mode: 'onBlur',
    defaultValues: {
      name: tournament?.name,
      description: tournament?.description,
      game: tournament?.game,
      priceMoney: tournament?.priceMoney,
      date: toDateInputString(tournament?.date),
    },
  });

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
    <FormProvider >
      <form onSubmit={handleSubmit(onSubmit)}>
        <Box sx={{ padding: 3 }}>
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6}>
              <Paper sx={{ padding: 2, backgroundColor: theme.palette.background.paper }}>
                <LabelInput {...register('name', validationRules.name)}
                  label="Name"
                  name="name"
                  type="string"
                  data-cy="name_input"
                />
              </Paper>
            </Grid>

            {/* <Grid item xs={12} sm={6}>
              <Paper sx={{ padding: 2, backgroundColor: theme.palette.background.paper }}>
                <LabelInput
                  label="Achternaam"
                  name="achternaam"
                  type="string"
                  validationRules={validationRules.achternaam}
                  data-cy="achternaam_input"
                />
              </Paper>
            </Grid>

            <Grid item xs={12} sm={6}>
              <Paper sx={{ padding: 2, backgroundColor: theme.palette.background.paper }}>
                <LabelInput
                  label="Leeftijd"
                  name="leeftijd"
                  type="number"
                  validationRules={validationRules.leeftijd}
                  data-cy="leeftijd_input"
                />
              </Paper>
            </Grid>

            <Grid item xs={12} sm={6}>
              <Paper sx={{ padding: 2, backgroundColor: theme.palette.background.paper }}>
                <LabelInput
                  label="Kindbeschrijving"
                  name="kindbeschrijving"
                  type="string"
                  validationRules={validationRules.kindbeschrijving}
                  data-cy="kindbeschrijving_input"
                />
              </Paper>
            </Grid>

            <Grid item xs={12} sm={6}>
              <Paper sx={{ padding: 2, backgroundColor: theme.palette.background.paper }}>
                <LabelInput
                  label="Zorgplan"
                  name="zorgplan"
                  type="string"
                  validationRules={validationRules.zorgplan}
                  data-cy="zorgplan_input"
                />
              </Paper>
            </Grid>

            <Grid item xs={12} sm={6}>
              <Paper sx={{ padding: 2, backgroundColor: theme.palette.background.paper }}>
                <LabelInput
                  label="ContactTelefoon"
                  name="contactTelefoon"
                  type="string"
                  validationRules={validationRules.contactTelefoon}
                  data-cy="contactTelefoon_input"
                />
              </Paper>
            </Grid>

            <Grid item xs={12} sm={6}>
              <Paper sx={{ padding: 2, backgroundColor: theme.palette.background.paper }}>
                <SelectList
                  label="Groep"
                  name="groep_id"
                  placeholder="-- Selecteer een groep --"
                  items={groepen}
                  validationRules={validationRules.groep_id}
                  data-cy="groep_input"
                />
              </Paper>
            </Grid> */}
          </Grid>

          <Box sx={{ marginTop: 3, display: 'flex', justifyContent: 'flex-end' }}>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              data-cy="submit_tournament"
              disabled={isSubmitting}
              sx={{ marginRight: 2 }}
            >
              {kind?.id ? 'Save Kind' : 'Add Kind'}
            </Button>

            <Link to="/kinderen" style={{ textDecoration: 'none' }}>
              <Button
                variant="outlined"
                color="secondary"
                disabled={isSubmitting}
                sx={{ paddingLeft: 3, paddingRight: 3 }}
              >
                Cancel
              </Button>
            </Link>
          </Box>
        </Box>
      </form>
    </FormProvider>
  );
}
