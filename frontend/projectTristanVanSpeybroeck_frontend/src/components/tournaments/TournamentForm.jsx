import { Box, Button, Stack, TextField, Typography } from '@mui/material';

export default function TournamentForm() {
  return (
    <Box
      component="form"
      noValidate
      autoComplete="off"
      sx={{
        maxWidth: 500,
        mx: 'auto',
        mt: 4,
        p: 3,
        border: '1px solid #ccc',
        borderRadius: 2,
        boxShadow: 2,
      }}
    >
      <Typography variant="h5" component="h1" gutterBottom>
        Create Tournament
      </Typography>

      <Stack spacing={2}>
        <TextField
          required
          id="name"
          name="name"
          label="Name"
          placeholder="name"
          fullWidth
        />

        <TextField
          required
          id="description"
          name="description"
          label="Description"
          placeholder="description"
          fullWidth
        />

        <TextField
          required
          id="game"
          name="game"
          label="Game"
          placeholder="game"
          fullWidth
        />

        <TextField
          id="date"
          name="date"
          label="Date"
          type="date"
          InputLabelProps={{ shrink: true }}
          fullWidth
        />

        <TextField
          id="priceMoney"
          name="priceMoney"
          label="Price Money (€)"
          type="number"
          inputProps={{ min: 0, step: 0.5 }}
          fullWidth
        />

        <Box sx={{ display: 'flex', justifyContent: 'flex-end', pt: 1 }}>
          <Button type="submit" variant="contained" color="primary">
            Save
          </Button>
        </Box>
      </Stack>
    </Box>
  );
}
