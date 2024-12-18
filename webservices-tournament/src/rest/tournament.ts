// src/rest/transaction.ts
import Router from '@koa/router';
import * as tournamentService from '../service/tournament';
import type { KoaContext, KoaRouter, TournamentAppContext, TournamentAppState } from '../types/koa';
import type { CreateTournamentRequest,
  CreateTournamentResponse,
  GetAllTournamentsResponse,
  GetTournamentByIdResponse,
  UpdateTournamentRequest,
  UpdateTournamentResponse,
} from '../types/tournament';
import type { IdParams } from '../types/common';
import Joi from 'joi';
import validate from '../core/validation';
import { requireAuthentication } from '../core/auth';
import type { GetAllTeamsInTournamentResponse, GetSpecificTeamInTournamentResponse } from '../types/team';
import * as TeamService from '../service/team';
import * as MemberService from '../service/member';
import type { checkMemberOutOfTournamentResponse, GetAllMembersInTournamentResponse
  , GetSpecificMemberInTournamentResponse
  , RegisterMemberInTournamentResponse } from '../types/member';

/**
 * @api {get} /tournaments Get All Tournaments
 * @apiName GetAllTournaments
 * @apiGroup Tournaments
 * @apiVersion 1.0.0
 * @apiDescription Haalt een lijst op van alle toernooien.
 *
 * @apiHeader {String} Authorization Bearer-token voor authenticatie (indien nodig).
 *
 * @apiSuccess {Object[]} items Lijst van toernooien.
 * @apiSuccess {Number} items.id Uniek ID van het toernooi.
 * @apiSuccess {Object} items.maker Maker van het toernooi.
 * @apiSuccess {Number} items.maker.id ID van de maker.
 * @apiSuccess {String} items.maker.name Naam van de maker.
 * @apiSuccess {String} items.name Naam van het toernooi.
 * @apiSuccess {String} items.description Beschrijving van het toernooi.
 * @apiSuccess {String} items.game Naam van het spel dat gespeeld wordt.
 * @apiSuccess {Number} items.priceMoney Prijzengeld van het toernooi.
 * @apiSuccess {String} items.date Datum en tijd van het toernooi (ISO-formaat).
 *
 * @apiSuccessExample {json} Success-Response:
 * HTTP/1.1 200 OK
 * {
 *   "items": [
 *     {
 *       "id": 101,
 *       "maker": {
 *         "id": 11,
 *         "name": "Alex"
 *       },
 *       "name": "Ultimate Showdown",
 *       "description": "Double elimination tournament",
 *       "game": "Valorant",
 *       "priceMoney": 3000,
 *       "date": "2025-09-12T14:00:00.000Z"
 *     },
 *     {
 *       "id": 102,
 *       "maker": {
 *         "id": 12,
 *         "name": "Jordan"
 *       },
 *       "name": "Champions Cup",
 *       "description": "Single elimination knockout",
 *       "game": "Dota 2",
 *       "priceMoney": 1500,
 *       "date": "2025-08-20T18:00:00.000Z"
 *     }
 *   ]
 * }
 *
 * @apiError (Error 400) BAD_REQUEST Validatiefout in de request (indien van toepassing).
 * @apiErrorExample {json} BAD_REQUEST:
 * HTTP/1.1 400 Bad Request
 * {
 *   "code": "BAD_REQUEST",
 *   "message": "Invalid query parameters."
 * }
 *
 * @apiError (Error 500) INTERNAL_SERVER_ERROR Onverwachte serverfout.
 * @apiErrorExample {json} INTERNAL_SERVER_ERROR:
 * HTTP/1.1 500 Internal Server Error
 * {
 *   "code": "INTERNAL_SERVER_ERROR",
 *   "message": "An unexpected error occurred."
 * }
 */

const getAllTournaments = async (ctx: KoaContext<GetAllTournamentsResponse>) => {
  const tournaments = await tournamentService.getAll();
  ctx.body = {
    items: tournaments,
  };
};

getAllTournaments.validationScheme = null;

/**
 * @api {get} /tournaments/me Get My Tournaments
 * @apiName GetMyTournaments
 * @apiGroup Tournaments
 * @apiVersion 1.0.0
 * @apiDescription Haalt een lijst op van alle toernooien die door de ingelogde gebruiker zijn aangemaakt.
 *
 * @apiHeader {String} Authorization Bearer-token voor authenticatie.
 *
 * @apiSuccess {Object[]} items Lijst van aangemaakte toernooien.
 * @apiSuccess {Number} items.id Uniek ID van het toernooi.
 * @apiSuccess {Object} items.maker Gegevens van de maker.
 * @apiSuccess {Number} items.maker.id ID van de maker.
 * @apiSuccess {String} items.maker.name Naam van de maker.
 * @apiSuccess {String} items.name Naam van het toernooi.
 * @apiSuccess {String} items.description Beschrijving van het toernooi.
 * @apiSuccess {String} items.game Naam van het spel dat gespeeld wordt.
 * @apiSuccess {Number} items.priceMoney Prijzengeld van het toernooi.
 * @apiSuccess {String} items.date Datum en tijd van het toernooi (ISO-formaat).
 *
 * @apiSuccessExample {json} Success-Response:
 * HTTP/1.1 200 OK
 * {
 *   "items": [
 *     {
 *       "id": 101,
 *       "maker": {
 *         "id": 11,
 *         "name": "Alex"
 *       },
 *       "name": "Pro League Finals",
 *       "description": "Double elimination rounds",
 *       "game": "Valorant",
 *       "priceMoney": 5000,
 *       "date": "2025-10-10T18:00:00.000Z"
 *     },
 *     {
 *       "id": 102,
 *       "maker": {
 *         "id": 11,
 *         "name": "Alex"
 *       },
 *       "name": "Winter Invitational",
 *       "description": "Single elimination tournament",
 *       "game": "CS:GO",
 *       "priceMoney": 3000,
 *       "date": "2025-12-15T12:00:00.000Z"
 *     }
 *   ]
 * }
 *
 * @apiError (Error 401) UNAUTHORIZED Token ontbreekt of is ongeldig.
 * @apiErrorExample {json} UNAUTHORIZED:
 * HTTP/1.1 401 Unauthorized
 * {
 *   "code": "UNAUTHORIZED",
 *   "message": "You are not logged in or token has expired."
 * }
 *
 * @apiError (Error 500) INTERNAL_SERVER_ERROR Onverwachte serverfout.
 * @apiErrorExample {json} INTERNAL_SERVER_ERROR:
 * HTTP/1.1 500 Internal Server Error
 * {
 *   "code": "INTERNAL_SERVER_ERROR",
 *   "message": "An unexpected error occurred."
 * }
 */

const getMyTournaments = async (ctx: KoaContext<GetAllTournamentsResponse>) => {
  const tournaments = await tournamentService.getTournamentsByMakerId(ctx.state.session.memberId);
  ctx.body = {
    items: tournaments,
  };
};

getMyTournaments.validationScheme = null;

/**
 * @api {post} /tournaments Create Tournament
 * @apiName CreateTournament
 * @apiGroup Tournaments
 * @apiVersion 1.0.0
 * @apiDescription Maak een nieuw toernooi aan met de opgegeven gegevens in de request body.
 *
 * @apiHeader {String} Authorization Bearer-token voor authenticatie.
 *
 * @apiBody {String} name Naam van het toernooi.
 * @apiBody {String} [description] Optionele beschrijving van het toernooi.
 * @apiBody {String} game Naam van het spel dat in het toernooi wordt gespeeld.
 * @apiBody {String} date Datum en tijd van het toernooi (ISO-formaat, moet in de toekomst liggen).
 * @apiBody {Number} [priceMoney] Optioneel bedrag prijzengeld voor het toernooi (moet positief zijn).
 *
 * @apiSuccess {Number} id Uniek ID van het toernooi.
 * @apiSuccess {String} name Naam van het toernooi.
 * @apiSuccess {String} description Beschrijving van het toernooi.
 * @apiSuccess {String} game Naam van het spel dat wordt gespeeld in het toernooi.
 * @apiSuccess {String} date Datum en tijd van het toernooi (ISO-formaat).
 * @apiSuccess {Number} priceMoney Prijzengeld voor het toernooi (optioneel).
 * @apiSuccess {Object} maker Informatie over de maker van het toernooi.
 * @apiSuccess {Number} maker.id ID van de maker van het toernooi.
 * @apiSuccess {String} maker.name Naam van de maker van het toernooi.
 *
 * @apiSuccessExample {json} Success-Response:
 * HTTP/1.1 201 Created
 * {
 *   "id": 5,
 *   "maker": {
 *     "id": 1,
 *     "name": "Tristan"
 *   },
 *   "name": "Tournament 4",
 *   "description": "Best out of 3",
 *   "game": "Civ 6",
 *   "priceMoney": 2000,
 *   "date": "2025-05-08T00:00:00.000Z"
 * }
 *
 * @apiError (Error 400) BAD_REQUEST Onjuiste of ontbrekende gegevens in de request body.
 * @apiError (Error 401) UNAUTHORIZED Gebruiker is niet ingelogd of token is verlopen.
 *
 * @apiErrorExample {json} BAD_REQUEST:
 * HTTP/1.1 400 Bad Request
 * {
 *   "code": "BAD_REQUEST",
 *   "message": "Invalid input data",
 *   "errors": {
 *     "name": "Name is required",
 *     "date": "Date must be in the future"
 *   }
 * }
 *
 * @apiErrorExample {json} UNAUTHORIZED:
 * HTTP/1.1 401 Unauthorized
 * {
 *   "code": "UNAUTHORIZED",
 *   "message": "You are not logged in or token has expired."
 * }
 */

const createTournaments = async (
  ctx: KoaContext<CreateTournamentResponse, void, CreateTournamentRequest> ) => {
  const newTournament = await tournamentService.create({
    ...ctx.request.body,
    makerID: ctx.state.session.memberId,
  });
  ctx.status = 201;
  ctx.body = newTournament;
};

// verder werken en kijken bij de joi syntax
createTournaments.validationScheme = {
  body:{
    name: Joi.string(),
    description: Joi.string().optional(),
    game: Joi.string(),
    date: Joi.date().iso().greater('now'),
    priceMoney: Joi.number().positive().optional(),
  },
};

/**
 * @api {get} /tournaments/:id Get Tournament by ID
 * @apiName GetTournamentById
 * @apiGroup Tournaments
 * @apiVersion 1.0.0
 * @apiDescription Haal een toernooi op op basis van het opgegeven toernooi-ID.
 *
 * @apiParam {Number} id Het unieke ID van het toernooi.
 *
 * @apiSuccess {Number} id Het ID van het toernooi.
 * @apiSuccess {Object} maker Gegevens over de maker van het toernooi.
 * @apiSuccess {Number} maker.id Het ID van de maker.
 * @apiSuccess {String} maker.name Naam van de maker.
 * @apiSuccess {String} name Naam van het toernooi.
 * @apiSuccess {String} description Beschrijving van het toernooi.
 * @apiSuccess {String} game Het spel dat wordt gespeeld in het toernooi.
 * @apiSuccess {Number} priceMoney Het prijzengeld voor het toernooi.
 * @apiSuccess {String} date Datum en tijd van het toernooi (ISO-formaat).
 *
 * @apiSuccessExample {json} Success-Response:
 * HTTP/1.1 200 OK
 * {
 *   "id": 1,
 *   "maker": {
 *     "id": 1,
 *     "name": "Tristan"
 *   },
 *   "name": "Tournament 1",
 *   "description": "Best out of 3",
 *   "game": "Rainbow Six Siege",
 *   "priceMoney": 2000,
 *   "date": "2025-06-08T17:00:00.000Z"
 * }
 *
 * @apiError (Error 400) BAD_REQUEST Onjuiste gegevens in de request (bijv. onjuist ID-formaat).
 * @apiError (Error 404) NOT_FOUND Geen toernooi gevonden met het opgegeven ID.
 *
 * @apiErrorExample {json} BAD_REQUEST:
 * HTTP/1.1 400 Bad Request
 * {
 *   "code": "BAD_REQUEST",
 *   "message": "Invalid tournament ID"
 * }
 *
 * @apiErrorExample {json} NOT_FOUND:
 * HTTP/1.1 404 Not Found
 * {
 *   "code": "NOT_FOUND",
 *   "message": "No tournament with this id exists"
 * }
 */

const getTournamentsById = async (ctx: KoaContext<GetTournamentByIdResponse, IdParams>) => {
  const response = await tournamentService.getById(Number(ctx.params.id));
  ctx.body = response;
};

getTournamentsById.validationScheme = {
  params: {
    id:Joi.number().integer().positive(),
  },
};

/**
 * @api {put} /tournaments/:id Update Tournament by ID
 * @apiName UpdateTournamentById
 * @apiGroup Tournaments
 * @apiVersion 1.0.0
 * @apiDescription Update de details van een bestaand toernooi op basis van het opgegeven toernooi-ID.
 *
 * @apiParam {Number} id Het unieke ID van het toernooi dat geüpdatet moet worden.
 *
 * @apiBody {String} name Naam van het toernooi.
 * @apiBody {String} [description] Beschrijving van het toernooi (optioneel).
 * @apiBody {String} game Het spel dat wordt gespeeld in het toernooi.
 * @apiBody {Date} date Datum en tijd van het toernooi (ISO-formaat, moet in de toekomst liggen).
 * @apiBody {Number} [priceMoney] Het prijzengeld voor het toernooi (optioneel).
 *
 * @apiSuccess {Number} id Het ID van het toernooi.
 * @apiSuccess {Number} makerID Het ID van de maker van het toernooi.
 * @apiSuccess {String} name Naam van het toernooi.
 * @apiSuccess {String} description Beschrijving van het toernooi.
 * @apiSuccess {String} game Het spel dat wordt gespeeld in het toernooi.
 * @apiSuccess {Number} priceMoney Het prijzengeld voor het toernooi.
 * @apiSuccess {String} date Datum en tijd van het toernooi (ISO-formaat).
 * @apiSuccess {Object} maker Gegevens over de maker van het toernooi.
 * @apiSuccess {Number} maker.id Het ID van de maker.
 * @apiSuccess {String} maker.name Naam van de maker.
 *
 * @apiSuccessExample {json} Success-Response:
 * HTTP/1.1 200 OK
 * {
 *   "id": 1,
 *   "makerID": 1,
 *   "name": "Testing",
 *   "description": "Best out of 5",
 *   "game": "Civ 6",
 *   "date": "2025-09-08T00:00:00.000Z",
 *   "priceMoney": 50,
 *   "maker": {
 *     "id": 1,
 *     "name": "Tristan"
 *   }
 * }
 *
 * @apiError (Error 400) VALIDATION_FAILED Fout in de validatie van de ingevoerde gegevens.
 * @apiError (Error 404) NOT_FOUND Geen toernooi gevonden met het opgegeven ID.
 * @apiError (Error 403) FORBIDDEN Je hebt geen toestemming om dit toernooi te bewerken.
 *
 * @apiErrorExample {json} VALIDATION_FAILED:
 * HTTP/1.1 400 Bad Request
 * {
 *   "code": "VALIDATION_FAILED",
 *   "message": "You are not the maker of this tournament"
 * }
 *
 * @apiErrorExample {json} NOT_FOUND:
 * HTTP/1.1 404 Not Found
 * {
 *   "code": "NOT_FOUND",
 *   "message": "No tournament with this id exists"
 * }
 *
 * @apiErrorExample {json} FORBIDDEN:
 * HTTP/1.1 403 Forbidden
 * {
 *   "code": "FORBIDDEN",
 *   "message": "You do not have permission to update this tournament"
 * }
 */

const updateTournamentsById = async (
  ctx: KoaContext<UpdateTournamentResponse,IdParams,UpdateTournamentRequest> ) => {
  ctx.body = await tournamentService.updateById(
    Number(ctx.params.id),ctx.state.session.memberId,{...ctx.request.body,
      date: new Date(ctx.request.body.date),
    });
};

updateTournamentsById.validationScheme = {
  params: {
    id:Joi.number().integer().positive(),
  },
  body:{
    name: Joi.string(),
    description: Joi.string().optional(),
    game: Joi.string(),
    date: Joi.date().iso().greater('now'),
    priceMoney: Joi.number().positive().optional(),
  },
};

/**
 * @api {delete} /tournaments/:id Delete Tournament by ID
 * @apiName DeleteTournamentById
 * @apiGroup Tournaments
 * @apiVersion 1.0.0
 * @apiDescription Verwijder een toernooi op basis van het opgegeven toernooi-ID.
 *  Alleen de maker van het toernooi of een geautoriseerde gebruiker kan dit doen.
 *
 * @apiParam {Number} id Het unieke ID van het toernooi dat verwijderd moet worden.
 *
 * @apiSuccess (Success 204) 204 No Content Het toernooi is succesvol verwijderd.
 *
 * @apiError (Error 400) VALIDATION_FAILED Fout in de validatie van de ingevoerde gegevens,
 *  bijvoorbeeld als de gebruiker geen maker is van het toernooi.
 * @apiError (Error 404) NOT_FOUND Geen toernooi gevonden met het opgegeven ID.
 *
 * @apiErrorExample {json} VALIDATION_FAILED:
 * HTTP/1.1 400 Bad Request
 * {
 *   "code": "VALIDATION_FAILED",
 *   "message": "You are not the maker of this tournament"
 * }
 *
 * @apiErrorExample {json} NOT_FOUND:
 * HTTP/1.1 404 Not Found
 * {
 *   "code": "NOT_FOUND",
 *   "message": "No tournament with this id exists"
 * }
 */

const deleteTournaments = async (ctx: KoaContext<void, IdParams>) => {
  await tournamentService.deleteById((ctx.params.id),ctx.state.session.memberId);
  ctx.status = 204;
};

deleteTournaments.validationScheme = {
  params: {
    id:Joi.number().integer().positive(),
  },
};
/**
 * @api {get} /tournaments/:id/teams Get All Teams in Tournament
 * @apiName GetAllTeamsInTournament
 * @apiGroup TeamTournament
 * @apiVersion 1.0.0
 * @apiDescription Haal alle teams op die zijn ingeschreven voor het opgegeven toernooi.
 *
 * @apiParam {Number} id Het unieke ID van het toernooi waarvan de teams moeten worden opgehaald.
 *
 * @apiSuccess (Success 200) 200 OK Een lijst met alle teams die zich hebben ingeschreven voor het toernooi.
 * 
 * @apiSuccessExample {json} Success Response:
 * HTTP/1.1 200 OK
 * {
 *   "items": [
 *     {
 *       "id": 1,
 *       "name": "Testing",
 *       "registrationDate": "2024-11-26T23:00:00.000Z"
 *     }
 *   ]
 * }
 *
 * @apiError (Error 400) VALIDATION_FAILED Foutmelding door Joi-validatie.
 * @apiError (Error 404) NOT_FOUND Geen toernooi gevonden met het opgegeven ID.
 *
 * @apiErrorExample {json} Error Response - VALIDATION_FAILED (fout in de `id`):
 * HTTP/1.1 400 Bad Request
 * {
 *   "code": "VALIDATION_FAILED",
 *   "message": "'id' must be a positive number"
 * }
 *
 * @apiErrorExample {json} Error Response - VALIDATION_FAILED (ontbrekende `id`):
 * HTTP/1.1 400 Bad Request
 * {
 *   "code": "VALIDATION_FAILED",
 *   "message": "'id' is required"
 * }
 *
 * @apiErrorExample {json} Error Response - NOT_FOUND:
 * HTTP/1.1 404 Not Found
 * {
 *   "code": "NOT_FOUND",
 *   "message": "No tournament with this id exists"
 * }
 */

const getAllTeamsInTournament = async (ctx: KoaContext<GetAllTeamsInTournamentResponse,IdParams>) => {
  const teams = await TeamService.getAllTeamsInTournament(Number(ctx.params.id));

  ctx.body = {
    items: teams.items,
  };
};

getAllTeamsInTournament.validationScheme = {
  params: {
    id:Joi.number().integer().positive(),
  },
};

/**
 * @api {get} /tournaments/:id/teams/:teamId Get Specific Team in Tournament
 * @apiName GetSpecificTeamByTournamentId
 * @apiGroup TeamTournament
 * @apiVersion 1.0.0
 * @apiDescription Haal een specifiek team op voor een bepaald toernooi op basis van hun team-ID en toernooi-ID.
 *
 * @apiParam {Number} id Het unieke ID van het toernooi waar het team zich bevindt.
 * @apiParam {Number} teamId Het unieke ID van het team binnen het toernooi.
 *
 * @apiSuccess (Success 200) 200 OK De gegevens van het specifieke team.
 * 
 * @apiSuccessExample {json} Success Response:
 * HTTP/1.1 200 OK
 * {
 *   "id": 1,
 *   "name": "Testing",
 *   "registrationDate": "2024-11-26T23:00:00.000Z"
 * }
 *
 * @apiError (Error 400) VALIDATION_FAILED Foutmelding door Joi-validatie.
 * @apiError (Error 404) NOT_FOUND Geen team of geen toernooi gevonden met de opgegeven ID's.
 *
 * @apiErrorExample {json} Error Response - VALIDATION_FAILED:
 * HTTP/1.1 400 Bad Request
 * {
 *   "code": "VALIDATION_FAILED",
 *   "message": "'id' and 'teamId' must be positive numbers"
 * }
 *
 * @apiErrorExample {json} Error Response - NOT_FOUND (geen team):
 * HTTP/1.1 404 Not Found
 * {
 *   "code": "NOT_FOUND",
 *   "message": "No team with this id exists in the tournament"
 * }
 *
 * @apiErrorExample {json} Error Response - NOT_FOUND (geen toernooi):
 * HTTP/1.1 404 Not Found
 * {
 *   "code": "NOT_FOUND",
 *   "message": "No tournament with this id exists"
 * }
 */

const getSpecificTeamByTournamentId = async (ctx: KoaContext<GetSpecificTeamInTournamentResponse,IdParams>) => {
  
  ctx.body = await TeamService.getSpecificTeamInTournament(Number(ctx.params.id), Number(ctx.params.teamId));
};

getSpecificTeamByTournamentId.validationScheme = {
  params: {
    id: Joi.number().integer().positive().required(),
    teamId: Joi.number().integer().positive().required(),
  },
};

/**
 * @api {post} /tournaments/:id/teams/:teamId Register Team to Tournament
 * @apiName RegisterTeamToTournament
 * @apiGroup TeamTournament
 * @apiVersion 1.0.0
 * @apiDescription Registreer een team voor een specifiek toernooi. Alleen teambeheerders of admins kunnen dit doen.
 *
 * @apiParam {Number} id Het unieke ID van het toernooi waar je het team aan wilt toevoegen.
 * @apiParam {Number} teamId Het unieke ID van het team dat je wilt registreren in het toernooi.
 *
 * @apiSuccess (Success 201) 201 Created Het team is succesvol geregistreerd in het toernooi.
 *
 * @apiSuccessExample {json} Success Response:
 * HTTP/1.1 201 Created
 * {
 *   "id": 3,
 *   "name": "Harde kern",
 *   "registrationDate": "2024-12-17T15:47:24.903Z"
 * }
 *
 * @apiError (Error 400) VALIDATION_FAILED Foutmelding door Joi-validatie.
 * @apiError (Error 403) FORBIDDEN Het lid heeft geen toestemming om dit team te beheren.
 * @apiError (Error 409) CONFLICT Het team is al geregistreerd in het toernooi.
 * @apiError (Error 404) NOT_FOUND Het toernooi of team bestaat niet.
 *
 * @apiErrorExample {json} Error Response - VALIDATION_FAILED:
 * HTTP/1.1 400 Bad Request
 * {
 *   "code": "VALIDATION_FAILED",
 *   "message": "'id' and 'teamId' must be positive numbers"
 * }
 *
 * @apiErrorExample {json} Error Response - FORBIDDEN:
 * HTTP/1.1 403 Forbidden
 * {
 *   "code": "FORBIDDEN",
 *   "message": "You do not have permission to manage this team"
 * }
 *
 * @apiErrorExample {json} Error Response - CONFLICT:
 * HTTP/1.1 409 Conflict
 * {
 *   "code": "CONFLICT",
 *   "message": "This team is already part of the tournament"
 * }
 *
 * @apiErrorExample {json} Error Response - NOT_FOUND (geen team):
 * HTTP/1.1 404 Not Found
 * {
 *   "code": "NOT_FOUND",
 *   "message": "No tournament with this id exists"
 * }
 *
 * @apiErrorExample {json} Error Response - NOT_FOUND (geen toernooi):
 * HTTP/1.1 404 Not Found
 * {
 *   "code": "NOT_FOUND",
 *   "message": "No team with this id exists"
 * }
 */

const registerTeamToTournament = async (ctx: KoaContext<GetSpecificTeamInTournamentResponse,IdParams>) =>  {
  const {id: tournamentId, teamId: teamId} = ctx.params;
  await TeamService.checkIfMemberCanManageTeam(ctx.state.session.memberId, Number(teamId));

  const response = await TeamService.registerTeamToTournament(tournamentId,Number(teamId));

  ctx.status = 201;
  ctx.body = response;
};

registerTeamToTournament.validationScheme = {
  params: {
    id: Joi.number().integer().positive().required(),
    teamId: Joi.number().integer().positive().required(),
  },
};

/**
 * @api {delete} /tournaments/:id/teams/:teamId Remove Team from Tournament
 * @apiName CheckTeamOutOfTournament
 * @apiGroup TeamTournament
 * @apiVersion 1.0.0
 * @apiDescription Verwijder een team uit een toernooi. Alleen teambeheerders of admins kunnen dit doen.
 *
 * @apiParam {Number} id Het unieke ID van het toernooi van waaruit je het team wilt verwijderen.
 * @apiParam {Number} teamId Het unieke ID van het team dat je wilt verwijderen uit het toernooi.
 *
 * @apiSuccess (Success 200) 200 OK Het team is succesvol verwijderd uit het toernooi.
 *
 * @apiSuccessExample {json} Success Response:
 * HTTP/1.1 200 OK
 *
 * @apiError (Error 400) VALIDATION_FAILED Foutmelding door Joi-validatie.
 * @apiError (Error 403) FORBIDDEN Het lid heeft geen toestemming om dit team te beheren.
 * @apiError (Error 404) NOT_FOUND Het toernooi of team bestaat niet of het team is niet geregistreerd in het toernooi.
 *
 * @apiErrorExample {json} Error Response - VALIDATION_FAILED:
 * HTTP/1.1 400 Bad Request
 * {
 *   "code": "VALIDATION_FAILED",
 *   "message": "'id' and 'teamId' must be positive numbers"
 * }
 *
 * @apiErrorExample {json} Error Response - FORBIDDEN:
 * HTTP/1.1 403 Forbidden
 * {
 *   "code": "FORBIDDEN",
 *   "message": "You do not have permission to manage this team"
 * }
 *
 * @apiErrorExample {json} Error Response - NOT_FOUND (geen team):
 * HTTP/1.1 404 Not Found
 * {
 *   "code": "NOT_FOUND",
 *   "message": "No tournament with this id exists"
 * }
 *
 * @apiErrorExample {json} Error Response - NOT_FOUND (team niet geregistreerd):
 * HTTP/1.1 404 Not Found
 * {
 *   "code": "NOT_FOUND",
 *   "message": "Team is not registered in this tournament"
 * }
 */

const checkTeamOutOfTournament = async (ctx: KoaContext<{message: string}, IdParams>) => {
  const { id: tournamentId, teamId } = ctx.params;

  await TeamService.checkIfMemberCanManageTeam(ctx.state.session.memberId, Number(teamId));
  await TeamService.checkTeamOutOfTournament(Number(tournamentId), Number(teamId));

  ctx.status = 200;
};

checkTeamOutOfTournament.validationScheme = {
  params: {
    id: Joi.number().integer().positive(),
    teamId: Joi.number().integer().positive(),
  },
};

//MemberTournament

/**
 * @api {get} /tournaments/:id/members Get All Members in Tournament
 * @apiName GetAllMembersInTournament
 * @apiGroup MemberTournament
 * @apiVersion 1.0.0
 * @apiDescription Verkrijg alle leden die zich hebben geregistreerd voor het opgegeven toernooi.
 *
 * @apiParam {Number} id Het unieke ID van het toernooi waarvoor je de leden wilt ophalen.
 *
 * @apiSuccess (Success 200) 200 OK De lijst met alle leden van het opgegeven toernooi.
 *
 * @apiSuccessExample {json} Success Response:
 * HTTP/1.1 200 OK
 * {
 *   "items": [
 *     {
 *       "id": 101,
 *       "name": "Alice",
 *       "email": "alice@example.com",
 *       "birthdate": "1995-05-10T00:00:00.000Z",
 *       "registrationDate": "2024-11-20T12:00:00.000Z"
 *     },
 *     {
 *       "id": 102,
 *       "name": "Bob",
 *       "email": "bob@example.com",
 *       "birthdate": "1998-01-15T00:00:00.000Z",
 *       "registrationDate": "2024-11-21T12:00:00.000Z"
 *     },
 *     {
 *       "id": 103,
 *       "name": "Charlie",
 *       "email": "charlie@example.com",
 *       "birthdate": "2000-07-23T00:00:00.000Z",
 *       "registrationDate": "2024-11-22T12:00:00.000Z"
 *     }
 *   ]
 * }
 *
 * @apiError (Error 400) VALIDATION_FAILED Foutmelding door Joi-validatie.
 * @apiError (Error 404) NOT_FOUND Het opgegeven toernooi bestaat niet.
 *
 * @apiErrorExample {json} Error Response - VALIDATION_FAILED:
 * HTTP/1.1 400 Bad Request
 * {
 *   "code": "VALIDATION_FAILED",
 *   "message": "'id' must be a positive integer"
 * }
 *
 * @apiErrorExample {json} Error Response - NOT_FOUND:
 * HTTP/1.1 404 Not Found
 * {
 *   "code": "NOT_FOUND",
 *   "message": "No tournament with this id exists"
 * }
 */

const getAllMembersInTournament = async (ctx: KoaContext<GetAllMembersInTournamentResponse,IdParams>) => {
  const tournamentId = ctx.params.id;
  await TeamService.checkIfTournamentExists(Number(tournamentId));

  ctx.body = await MemberService.GetAllMembersInTournament(tournamentId);
};

getAllMembersInTournament.validationScheme = {
  params: {
    id: Joi.number().integer().positive(),
  },
};

/**
 * @api {get} /tournaments/:id/members/:memberId Get Specific Member in Tournament
 * @apiName GetSpecificMemberInTournament
 * @apiGroup MemberTournament
 * @apiVersion 1.0.0
 * @apiDescription Verkrijg specifieke informatie over een lid dat zich heeft geregistreerd voor een toernooi.
 *
 * @apiParam {Number} id Het unieke ID van het toernooi waarvoor je de gegevens van het lid wilt ophalen.
 * @apiParam {Number} memberId Het unieke ID van het lid binnen het toernooi.
 *
 * @apiSuccess (Success 200) 200 OK De gegevens van het opgegeven lid in het toernooi.
 *
 * @apiSuccessExample {json} Success Response:
 * HTTP/1.1 200 OK
 * {
 *   "id": 101,
 *   "name": "Alice",
 *   "email": "alice@example.com",
 *   "birthdate": "1995-05-10T00:00:00.000Z",
 *   "registrationDate": "2024-11-20T12:00:00.000Z"
 * }
 *
 * @apiError (Error 400) VALIDATION_FAILED Foutmelding door Joi-validatie.
 * @apiError (Error 404) NOT_FOUND Het opgegeven lid of toernooi bestaat niet.
 *
 * @apiErrorExample {json} Error Response - VALIDATION_FAILED:
 * HTTP/1.1 400 Bad Request
 * {
 *   "code": "VALIDATION_FAILED",
 *   "message": "'id' and 'memberId' must be positive integers"
 * }
 *
 * @apiErrorExample {json} Error Response - NOT_FOUND:
 * HTTP/1.1 404 Not Found
 * {
 *   "code": "NOT_FOUND",
 *   "message": "No member with this id exists in the tournament"
 * }
 * HTTP/1.1 404 Not Found
 * {
 *   "code": "NOT_FOUND",
 *   "message": "No tournament with this id exists"
 * }
 */

const getSpecificMemberInTournament = async (ctx: KoaContext<GetSpecificMemberInTournamentResponse, IdParams>) => {
  const {id: tournamentId, memberId} = ctx.params;
  await TeamService.checkIfTournamentExists(Number(tournamentId));

  ctx.body = await MemberService.GetSpecificMemberInTournament(Number(tournamentId),Number(memberId));
};

getSpecificMemberInTournament.validationScheme = {
  params: {
    id: Joi.number().integer().positive(),
    memberId: Joi.number().integer().positive(),
  },
};

/**
 * @api {post} /tournaments/:id/members Register Member in Tournament
 * @apiName RegisterMemberInTournament
 * @apiGroup MemberTournament
 * @apiVersion 1.0.0
 * @apiDescription Registreer een lid voor een specifiek toernooi.
 *
 * @apiParam {Number} id Het unieke ID van het toernooi waarin je het lid wilt registreren.
 *
 * @apiSuccess (Success 201) 201 Created De gegevens van het lid na succesvolle registratie in het toernooi.
 *
 * @apiSuccessExample {json} Success Response:
 * HTTP/1.1 201 Created
 * {
 *   "id": 101,
 *   "name": "Alice",
 *   "email": "alice@example.com",
 *   "birthdate": "1995-05-10T00:00:00.000Z",
 *   "registrationDate": "2024-11-20T12:00:00.000Z"
 * }
 *
 * @apiError (Error 400) VALIDATION_FAILED Foutmelding door Joi-validatie.
 * @apiError (Error 404) NOT_FOUND Het opgegeven toernooi bestaat niet.
 * @apiError (Error 401) UNAUTHORIZED Foutmelding door verlopen of niet ingelogde sessie.
 *
 * @apiErrorExample {json} Error Response - VALIDATION_FAILED:
 * HTTP/1.1 400 Bad Request
 * {
 *   "code": "VALIDATION_FAILED",
 *   "message": "'id' must be a positive integer"
 * }
 *
 * @apiErrorExample {json} Error Response - NOT_FOUND:
 * HTTP/1.1 404 Not Found
 * {
 *   "code": "NOT_FOUND",
 *   "message": "No tournament with this id exists"
 * }
 *
 * @apiErrorExample {json} Error Response - UNAUTHORIZED:
 * HTTP/1.1 401 Unauthorized
 * {
 *   "code": "UNAUTHORIZED",
 *   "message": "Token expired or not logged in"
 * }
 */

const registerMemberInTournament = async (ctx: KoaContext<RegisterMemberInTournamentResponse,IdParams>) => {
  const tournId = ctx.params.id;
  const memberId = ctx.state.session.memberId;
  await TeamService.checkIfTournamentExists(Number(tournId));

  ctx.status = 201;
  ctx.body = await MemberService.registerMemberInTournament(Number(tournId), memberId);
};

registerMemberInTournament.validationScheme = {
  params: {
    id: Joi.number().integer().positive(),
  },
};

/**
 * @api {post} /tournaments/:id/members/checkout Check Member Out of Tournament
 * @apiName CheckMemberOutOfTournament
 * @apiGroup MemberTournament
 * @apiVersion 1.0.0
 * @apiDescription Verwijder een lid uit een specifiek toernooi.
 *
 * @apiParam {Number} id Het unieke ID van het toernooi waar het lid uit verwijderd moet worden.
 *
 * @apiSuccess (Success 200) 200 OK Bevestiging dat het lid succesvol uit het toernooi is verwijderd.
 *
 * @apiSuccessExample {json} Success Response:
 * HTTP/1.1 200 OK
 * {
 *   "message": "Member succesfully checked out of tournament"
 * }
 *
 * @apiError (Error 400) VALIDATION_FAILED Foutmelding door Joi-validatie.
 * @apiError (Error 404) NOT_FOUND Het opgegeven toernooi of lid bestaat niet.
 * @apiError (Error 401) UNAUTHORIZED Foutmelding door verlopen of niet ingelogde sessie.
 *
 * @apiErrorExample {json} Error Response - VALIDATION_FAILED:
 * HTTP/1.1 400 Bad Request
 * {
 *   "code": "VALIDATION_FAILED",
 *   "message": "'id' must be a positive integer"
 * }
 *
 * @apiErrorExample {json} Error Response - NOT_FOUND (Toernooi):
 * HTTP/1.1 404 Not Found
 * {
 *   "code": "NOT_FOUND",
 *   "message": "No tournament with this id exists"
 * }
 *
 * @apiErrorExample {json} Error Response - NOT_FOUND (Lid):
 * HTTP/1.1 404 Not Found
 * {
 *   "code": "NOT_FOUND",
 *   "message": "No member with this id exists in the tournament"
 * }
 *
 * @apiErrorExample {json} Error Response - UNAUTHORIZED:
 * HTTP/1.1 401 Unauthorized
 * {
 *   "code": "UNAUTHORIZED",
 *   "message": "Token expired or not logged in"
 * }
 */

const checkMemberOutOfTournament = async (ctx: KoaContext<checkMemberOutOfTournamentResponse, IdParams>) => {
  const tournId = ctx.params.id;
  const memberId = ctx.state.session.memberId;
  await TeamService.checkIfTournamentExists(Number(tournId));

  ctx.body = await MemberService.checkMemberOutOfTournament(Number(tournId),memberId);
};

checkMemberOutOfTournament.validationScheme = {
  params: {
    id: Joi.number().integer().positive(),
  },
};

export default (parent: KoaRouter) => {
  const router = new Router<TournamentAppState,TournamentAppContext>({
    prefix: '/tournaments',
  });

  // router.use(requireAuthentication);

  router.get('/', validate(getAllTournaments.validationScheme), getAllTournaments);
  router.get('/me', requireAuthentication, validate(getMyTournaments.validationScheme), getMyTournaments);
  router.post('/',requireAuthentication,validate(createTournaments.validationScheme), createTournaments);
  router.get('/:id',validate(getTournamentsById.validationScheme),getTournamentsById);
  router.put('/:id',requireAuthentication,validate(updateTournamentsById.validationScheme), updateTournamentsById);
  router.delete('/:id',requireAuthentication,validate(deleteTournaments.validationScheme),deleteTournaments);
  // TeamTournament
  router.get('/:id/teams', validate(getAllTeamsInTournament.validationScheme),getAllTeamsInTournament);
  router.get('/:id/teams/:teamId', validate(getSpecificTeamByTournamentId.validationScheme)
    ,getSpecificTeamByTournamentId);
  router.post('/:id/teams/:teamId', requireAuthentication
    ,validate(registerTeamToTournament.validationScheme),registerTeamToTournament);
  router.delete('/:id/teams/:teamId', requireAuthentication
    ,validate(checkTeamOutOfTournament.validationScheme),checkTeamOutOfTournament);
  //MemberTournament
  router.get('/:id/members', validate(getAllMembersInTournament.validationScheme), getAllMembersInTournament);
  router.get('/:id/members/:memberId', validate(getSpecificMemberInTournament.validationScheme)
    , getSpecificMemberInTournament);
  router.post('/:id/members', requireAuthentication
    ,validate(registerMemberInTournament.validationScheme), registerMemberInTournament);
  router.delete('/:id/members', requireAuthentication
    ,validate(checkMemberOutOfTournament.validationScheme), checkMemberOutOfTournament);

  parent.use(router.routes()).use(router.allowedMethods());
};
