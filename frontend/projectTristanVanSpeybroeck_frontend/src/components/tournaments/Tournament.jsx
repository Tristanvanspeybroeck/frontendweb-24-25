import { Link } from "react-router-dom";
import Button from '@mui/material/Button'
import DeleteIcon from '@mui/icons-material/Delete';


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
    <div className="card bg-light border-dark mb-4">
      <div className="card-body">
        <h5 className="card-title">{name}</h5>
        <dl>
          <dt>Description:</dt>
          <dd>{description}</dd>

          <dt>Game:</dt>
          <dd>{game}</dd>

          <dt>Price Money:</dt>
          <dd>{amountFormat.format(priceMoney)}</dd>

          <dt>Date:</dt>
          <dd>{dateFormat.format(new Date(date))}</dd>

          <dt>Maker:</dt>
          <dd>{maker?.name || 'Unknown'}</dd>
        </dl>
        <Button onClick={handleDelete} color="error" startIcon={<DeleteIcon />}>
          Delete
        </Button>
        <Button
          variant="contained"
          component={Link}
          to={`/tournaments/${id}`}>
          More info
        </Button>
      </div>
    </div>
  );
};

export default Tournament;