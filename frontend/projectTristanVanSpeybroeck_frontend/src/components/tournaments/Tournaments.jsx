export default function Tournament({name,description,game,priceMoney}) {

  return <div className='text-bg-dark' style={{ textAlign: 'center' }}>
    {name}, description: {description}, game: {game}, priceMoney: {priceMoney}</div>;
}
