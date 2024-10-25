import { TOURNAMENTS } from '../data/mock_data';

export const getAll = () => {
  return TOURNAMENTS;
};

export const getById = (id: number) => {
  return TOURNAMENTS.find((t) => t.id === id);
};

export const create = ({ name,description,game, priceMoney, date }: any) => {

  const maxId = Math.max(...TOURNAMENTS.map((i) => i.id));

  const newTournament = {
    id: maxId + 1,
    name,
    description,
    game,
    priceMoney,
    date,
  };
  TOURNAMENTS.push(newTournament);
  return newTournament;
};

export const updateById = (
  id: number,
  { name,description,game, priceMoney, date }: any,
) => {
  const existingTournament = TOURNAMENTS.find((t) => t.id === id);

  if(!existingTournament){
    throw new Error(`Tournament with id ${id} not found!`);
  }
  existingTournament.name = name;
  existingTournament.description = description;
  existingTournament.game = game;
  existingTournament.priceMoney = priceMoney;
  existingTournament.date = date;
  return existingTournament;
};

export const deleteById = (id: number) => {
  TOURNAMENTS.splice(id,1);
};
