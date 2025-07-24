import { Link } from "react-router-dom";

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

const Tournament = ({ id, name, maker, description = 'No description provided', game = 'Unknown game', priceMoney = 0, date, onDelete = (f) => f }) => {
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
        <button className="btn btn-primary" onClick={handleDelete}>
          Delete
        </button>
        <button className="btn btn-primary" >
           <Link to={`/tournaments/${id}`} className="btn btn-primary">More info</Link>
        </button>

      </div>
    </div>
  );
};

export default Tournament;