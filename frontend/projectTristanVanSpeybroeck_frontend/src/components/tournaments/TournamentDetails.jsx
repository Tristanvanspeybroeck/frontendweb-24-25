import { Link } from "react-router-dom"
import { Button, Card, CardContent, Typography, CardActions, Box } from '@mui/material'
import { useThemeColor } from "../../contexts/Theme"
import { memo } from "react";
import { FormProvider } from "react-hook-form";
import { useForm } from "react-hook-form";

const dateFormat = new Intl.DateTimeFormat('nl-BE', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

const amountFormat = new Intl.NumberFormat('nl-BE', {
  currency: 'EUR',
  style: 'currency',
  maximumFractionDigits: 2,
  minimumFractionDigits: 2,
});

const TournamentDetails = memo(function TournamentDetails({ name, maker, description = 'No description provided', game = 'Unknown game', priceMoney = 0, date, registerMember, unRegisterMember, isRegistered }) {
  const theme = useThemeColor();

  const methods = useForm({
    mode: 'onBlur',
  });

  const {
    handleSubmit,
    formState: { isSubmitting },
  } = methods;

  const onSubmit = async () => {

    if (isRegistered) {
      await unRegisterMember()
    } else {
      await registerMember()
    }
  };

  return (
    <Box
      sx={{
        minHeight: '70vh',
        display: 'flex',
        justifyContent: 'left',
        alignItems: 'start',
        px: 2,
      }}
    >
      <FormProvider {...methods}>
        <Card component='form' onSubmit={handleSubmit(onSubmit)}
          sx={{
            minWidth: 500,
            maxWidth: 600,
            width: '100%',
            padding: 4,
            borderRadius: 2,
            boxShadow: 4,
            backgroundColor: theme.palette.background.default,
            color: theme.palette.text.primary,
            border: `1px solid ${theme.palette.text.secondary}`,
          }}
        >
          <CardContent>
            <Typography data-cy="tournament_detail_name" variant="h4" gutterBottom>{name}</Typography>

            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle2" fontWeight="bold">Description:</Typography>
              <Typography data-cy="tournament_detail_description" variant="body1">{description || 'No description provided'}</Typography>
            </Box>

            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle2" fontWeight="bold">Game:</Typography>
              <Typography data-cy="tournament_detail_game" variant="body1">{game}</Typography>
            </Box>

            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle2" fontWeight="bold">Prize Money:</Typography>
              <Typography data-cy="tournament_detail_priceMoney" variant="body1">{amountFormat.format(priceMoney)}</Typography>
            </Box>

            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle2" fontWeight="bold">Date:</Typography>
              <Typography data-cy="tournament_detail_date" variant="body1">
                {dateFormat.format(new Date(date)).replace(',', ' at')}
              </Typography>
            </Box>

            <Box>
              <Typography variant="subtitle2" fontWeight="bold">Maker:</Typography>
              <Typography data-cy="tournament_detail_maker" variant="body1">{maker?.name || 'Unknown'}</Typography>
            </Box>
          </CardContent>

          <CardActions sx={{ justifyContent: 'flex-end', px: 2, pb: 2 }}>
            <Button variant="contained" type="submit" disabled={isSubmitting}
            data-cy="tournament_detail_submit_btn"
              sx={{
                borderColor: theme.palette.secondary.main, color: theme.palette.text.primary, bgcolor: theme.palette.secondary.main,
                '&:hover': {
                  boxShadow: `0 0 10px ${theme.palette.primary.main}`,
                }
              }}>
              {isRegistered ? 'Unregister' : 'Register'}
            </Button>
            <Button variant="outlined" component={Link} to="/tournaments"
              sx={{
                borderColor: theme.palette.secondary.main, color: theme.palette.secondary.main,
                '&:hover': {
                  boxShadow: `0 0 10px ${theme.palette.primary.main}`,
                }
              }}>
              Back to List
            </Button>
          </CardActions>
        </Card>
      </FormProvider >
    </Box>
  );
});

export default TournamentDetails;
