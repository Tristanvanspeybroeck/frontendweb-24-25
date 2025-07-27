import Tournament from "./Tournament";

const TournametsList = ({ tournaments, onDelete }) => {
  if(tournaments.lenght === 0){
    return <div className="alert alert-info">There are no tournaments yet.</div>
  }

  return (
    <div className='grid mt-3'>
      <div className='row row-cols-1 row-cols-md-2 row-cols-lg-3 row-cols-xxl-4 g-3'>
        {tournaments.map((t) => (
          <div className='col' key={t.id}>
            <Tournament {...t} onDelete={onDelete} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default TournametsList;
