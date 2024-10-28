export default function Tournament({name,maker,description,game,priceMoney}) {

  return (
    <div className='card bg-light border-dark mb-4'>
      <div className='card-body'>
        <h5 className='card-title'>{name}</h5>
        <p>{description}</p>
        <p>Game: {game}</p>
        <p>Price money: {priceMoney}</p>
        <p>Maker: {maker.name}</p>
        <button className='btn btn-primary'>inschrijven</button>
        <button className='btn btn-primary'>more info</button>
      </div>
    </div>
  );
}
