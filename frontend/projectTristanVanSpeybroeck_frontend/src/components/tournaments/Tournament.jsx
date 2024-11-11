const Tournament = ({id,name,maker,description,game,priceMoney, onDelete = (f) => f}) => {

const handleDelete = () => {
 onDelete(id);  
}
  return (
    <div className='card bg-light border-dark mb-4'>
      <div className='card-body'>
        <h5 className='card-title'>{name}</h5>
        <p>{description}</p>
        <p>Game: {game}</p>
        <p>Price money: {priceMoney}</p>
        <p>Maker: {maker.name}</p>
        <button className='btn btn-primary' onClick={handleDelete}>delete</button>
        <button className='btn btn-primary'>more info</button>
      </div>
    </div>
  );
}

export default Tournament;