import { Link } from "react-router-dom"
import Button from '@mui/material/Button'
import DeleteIcon from '@mui/icons-material/Delete'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from "@mui/material/Typography"
import CardActions from "@mui/material/CardActions"
import Box from "@mui/material/Box"

const dateFormat = new Intl.DateTimeFormat('nl-BE', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});

const amountFormat = new Intl.NumberFormat('nl-BE', {
  currency: 'EUR',
  style: 'currency',
  maximumFractionDigits: 2,
  minimumFractionDigits: 2,
});

function Tournament({ id, name, maker, description = 'No description provided', game = 'Unknown game', priceMoney = 0, date, onDelete }) {

  const handleDelete = () => {
    onDelete(id);
  };

  return (
    <Card sx={{ minWidth: 275, mb: 3, backgroundColor: '#f8f9fa', border: '1px solid #343a40' }}>
      <CardContent>
        <Typography variant="h5" component="div" sx={{ mb: 2 }}>
          {name}
        </Typography>

        <Box sx={{ mb: 1 }}>
          <Typography variant="subtitle2" fontWeight="bold">Description:</Typography>
          <Typography variant="body2">{description}</Typography>
        </Box>

        <Box sx={{ mb: 1 }}>
          <Typography variant="subtitle2" fontWeight="bold">Game:</Typography>
          <Typography variant="body2">{game}</Typography>
        </Box>

        <Box sx={{ mb: 1 }}>
          <Typography variant="subtitle2" fontWeight="bold">Price Money:</Typography>
          <Typography variant="body2">{amountFormat.format(priceMoney)}</Typography>
        </Box>

        <Box sx={{ mb: 1 }}>
          <Typography variant="subtitle2" fontWeight="bold">Date:</Typography>
          <Typography variant="body2">{dateFormat.format(new Date(date))}</Typography>
        </Box>

        <Box>
          <Typography variant="subtitle2" fontWeight="bold">Maker:</Typography>
          <Typography variant="body2">{maker?.name || 'Unknown'}</Typography>
        </Box>
      </CardContent>

      <CardActions sx={{ px: 2, pb: 2 }}>
        <Button
          onClick={handleDelete}
          color="error"
          startIcon={<DeleteIcon />}
        >
          Delete
        </Button>
        <Button
          variant="contained"
          component={Link}
          to={`/tournaments/${id}`}
        >
          More Info
        </Button>
      </CardActions>
    </Card>
  );
};

export default Tournament;
