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
 * @apiDescription Retrieves a list of all tournaments.
 *
 * @apiHeader {String} Authorization Bearer token for authentication (if required).
 *
 * @apiSuccess {Object[]} items List of tournaments.
 * @apiSuccess {Number} items.id Unique ID of the tournament.
 * @apiSuccess {Object} items.maker Maker of the tournament.
 * @apiSuccess {Number} items.maker.id ID of the maker.
 * @apiSuccess {String} items.maker.name Name of the maker.
 * @apiSuccess {String} items.name Name of the tournament.
 * @apiSuccess {String} items.description Description of the tournament.
 * @apiSuccess {String} items.game Name of the game being played.
 * @apiSuccess {Number} items.priceMoney Prize money of the tournament.
 * @apiSuccess {String} items.date Date and time of the tournament (ISO format).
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
 * @apiError (Error 400) BAD_REQUEST Validation error in the request (if applicable).
 * @apiErrorExample {json} BAD_REQUEST:
 * HTTP/1.1 400 Bad Request
 * {
 *   "code": "BAD_REQUEST",
 *   "message": "Invalid query parameters."
 * }
 *
 * @apiError (Error 500) INTERNAL_SERVER_ERROR Unexpected server error.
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
 * @apiDescription Retrieves a list of all tournaments created by the logged-in user.
 *
 * @apiHeader {String} Authorization Bearer token for authentication.
 *
 * @apiSuccess {Object[]} items List of tournaments created.
 * @apiSuccess {Number} items.id Unique ID of the tournament.
 * @apiSuccess {Object} items.maker Maker information of the tournament.
 * @apiSuccess {Number} items.maker.id ID of the maker.
 * @apiSuccess {String} items.maker.name Name of the maker.
 * @apiSuccess {String} items.name Name of the tournament.
 * @apiSuccess {String} items.description Description of the tournament.
 * @apiSuccess {String} items.game Name of the game being played.
 * @apiSuccess {Number} items.priceMoney Prize money of the tournament.
 * @apiSuccess {String} items.date Date and time of the tournament (ISO format).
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
 * @apiError (Error 401) UNAUTHORIZED Token is missing or invalid.
 * @apiErrorExample {json} UNAUTHORIZED:
 * HTTP/1.1 401 Unauthorized
 * {
 *   "code": "UNAUTHORIZED",
 *   "message": "You are not logged in or token has expired."
 * }
 *
 * @apiError (Error 500) INTERNAL_SERVER_ERROR Unexpected server error.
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
 * @apiDescription Creates a new tournament with the specified data in the request body.
 *
 * @apiHeader {String} Authorization Bearer token for authentication.
 *
 * @apiBody {String} name Name of the tournament.
 * @apiBody {String} [description] Optional description of the tournament.
 * @apiBody {String} game Name of the game played in the tournament.
 * @apiBody {String} date Date and time of the tournament (ISO format, must be in the future).
 * @apiBody {Number} [priceMoney] Optional prize money for the tournament (must be positive).
 *
 * @apiSuccess {Number} id Unique ID of the tournament.
 * @apiSuccess {String} name Name of the tournament.
 * @apiSuccess {String} description Description of the tournament.
 * @apiSuccess {String} game Name of the game played in the tournament.
 * @apiSuccess {String} date Date and time of the tournament (ISO format).
 * @apiSuccess {Number} priceMoney Prize money for the tournament (optional).
 * @apiSuccess {Object} maker Information about the tournament maker.
 * @apiSuccess {Number} maker.id ID of the tournament maker.
 * @apiSuccess {String} maker.name Name of the tournament maker.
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
 * @apiError (Error 400) BAD_REQUEST Incorrect or missing data in the request body.
 * @apiError (Error 401) UNAUTHORIZED User is not logged in or token has expired.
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
 * @apiDescription Retrieve a tournament based on the provided tournament ID.
 *
 * @apiParam {Number} id The unique ID of the tournament.
 *
 * @apiSuccess {Number} id The ID of the tournament.
 * @apiSuccess {Object} maker Information about the maker of the tournament.
 * @apiSuccess {Number} maker.id The ID of the maker.
 * @apiSuccess {String} maker.name Name of the maker.
 * @apiSuccess {String} name Name of the tournament.
 * @apiSuccess {String} description Description of the tournament.
 * @apiSuccess {String} game The game played in the tournament.
 * @apiSuccess {Number} priceMoney Prize money for the tournament.
 * @apiSuccess {String} date Date and time of the tournament (ISO format).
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
 * @apiError (Error 400) BAD_REQUEST Incorrect data in the request (e.g., invalid ID format).
 * @apiError (Error 404) NOT_FOUND No tournament found with the provided ID.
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
 * @apiDescription Update the details of an existing tournament based on the provided tournament ID.
 *
 * @apiParam {Number} id The unique ID of the tournament to be updated.
 *
 * @apiBody {String} name The name of the tournament.
 * @apiBody {String} [description] Optional description of the tournament.
 * @apiBody {String} game The game played in the tournament.
 * @apiBody {Date} date Date and time of the tournament (ISO format, must be in the future).
 * @apiBody {Number} [priceMoney] Optional prize money for the tournament.
 *
 * @apiSuccess {Number} id The ID of the tournament.
 * @apiSuccess {Number} makerID The ID of the maker of the tournament.
 * @apiSuccess {String} name The name of the tournament.
 * @apiSuccess {String} description The description of the tournament.
 * @apiSuccess {String} game The game played in the tournament.
 * @apiSuccess {Number} priceMoney The prize money for the tournament.
 * @apiSuccess {String} date The date and time of the tournament (ISO format).
 * @apiSuccess {Object} maker Information about the maker of the tournament.
 * @apiSuccess {Number} maker.id The ID of the maker.
 * @apiSuccess {String} maker.name The name of the maker.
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
 * @apiError (Error 400) VALIDATION_FAILED Error in the validation of the provided data.
 * @apiError (Error 404) NOT_FOUND No tournament found with the provided ID.
 * @apiError (Error 403) FORBIDDEN You do not have permission to edit this tournament.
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
 * @apiDescription Delete a tournament based on the provided tournament ID.
 * Only the maker of the tournament or an authorized user can perform this action.
 *
 * @apiParam {Number} id The unique ID of the tournament to be deleted.
 *
 * @apiSuccess (Success 204) 204 No Content The tournament was successfully deleted.
 *
 * @apiError (Error 400) VALIDATION_FAILED Validation error in the input data,
 *  for example if the user is not the maker of the tournament.
 * @apiError (Error 404) NOT_FOUND No tournament found with the provided ID.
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
 * @apiDescription Retrieve all teams registered for the specified tournament.
 *
 * @apiParam {Number} id The unique ID of the tournament whose teams need to be retrieved.
 *
 * @apiSuccess (Success 200) 200 OK A list of all teams that have registered for the tournament.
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
 * @apiError (Error 400) VALIDATION_FAILED Error message due to Joi validation failure.
 * @apiError (Error 404) NOT_FOUND No tournament found with the provided ID.
 *
 * @apiErrorExample {json} Error Response - VALIDATION_FAILED (invalid `id`):
 * HTTP/1.1 400 Bad Request
 * {
 *   "code": "VALIDATION_FAILED",
 *   "message": "'id' must be a positive number"
 * }
 *
 * @apiErrorExample {json} Error Response - VALIDATION_FAILED (missing `id`):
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
 * @apiDescription Retrieve a specific team in a tournament based on the team ID and tournament ID.
 *
 * @apiParam {Number} id The unique ID of the tournament where the team is located.
 * @apiParam {Number} teamId The unique ID of the team within the tournament.
 *
 * @apiSuccess (Success 200) 200 OK The details of the specific team.
 * 
 * @apiSuccessExample {json} Success Response:
 * HTTP/1.1 200 OK
 * {
 *   "id": 1,
 *   "name": "Testing",
 *   "registrationDate": "2024-11-26T23:00:00.000Z"
 * }
 *
 * @apiError (Error 400) VALIDATION_FAILED Error message due to Joi validation failure.
 * @apiError (Error 404) NOT_FOUND No team or tournament found with the provided IDs.
 *
 * @apiErrorExample {json} Error Response - VALIDATION_FAILED:
 * HTTP/1.1 400 Bad Request
 * {
 *   "code": "VALIDATION_FAILED",
 *   "message": "'id' and 'teamId' must be positive numbers"
 * }
 *
 * @apiErrorExample {json} Error Response - NOT_FOUND (no team):
 * HTTP/1.1 404 Not Found
 * {
 *   "code": "NOT_FOUND",
 *   "message": "No team with this id exists in the tournament"
 * }
 *
 * @apiErrorExample {json} Error Response - NOT_FOUND (no tournament):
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
 * @apiDescription Register a team for a specific tournament. Only team managers or admins can do this.
 *
 * @apiParam {Number} id The unique ID of the tournament to which the team should be added.
 * @apiParam {Number} teamId The unique ID of the team you want to register in the tournament.
 *
 * @apiSuccess (Success 201) 201 Created The team has been successfully registered in the tournament.
 *
 * @apiSuccessExample {json} Success Response:
 * HTTP/1.1 201 Created
 * {
 *   "id": 3,
 *   "name": "Hard Core",
 *   "registrationDate": "2024-12-17T15:47:24.903Z"
 * }
 *
 * @apiError (Error 400) VALIDATION_FAILED Error message due to Joi validation failure.
 * @apiError (Error 403) FORBIDDEN The member does not have permission to manage this team.
 * @apiError (Error 409) CONFLICT The team is already registered in the tournament.
 * @apiError (Error 404) NOT_FOUND The tournament or team does not exist.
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
 * @apiErrorExample {json} Error Response - NOT_FOUND (no team):
 * HTTP/1.1 404 Not Found
 * {
 *   "code": "NOT_FOUND",
 *   "message": "No tournament with this id exists"
 * }
 *
 * @apiErrorExample {json} Error Response - NOT_FOUND (no tournament):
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
 * @apiDescription Remove a team from a tournament. Only team managers or admins can do this.
 *
 * @apiParam {Number} id The unique ID of the tournament from which you want to remove the team.
 * @apiParam {Number} teamId The unique ID of the team you want to remove from the tournament.
 *
 * @apiSuccess (Success 200) 200 OK The team has been successfully removed from the tournament.
 *
 * @apiSuccessExample {json} Success Response:
 * HTTP/1.1 200 OK
 *
 * @apiError (Error 400) VALIDATION_FAILED Error message due to Joi validation failure.
 * @apiError (Error 403) FORBIDDEN The member does not have permission to manage this team.
 * @apiError (Error 404) NOT_FOUND The tournament or team does 
 * not exist or the team is not registered in the tournament.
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
 * @apiErrorExample {json} Error Response - NOT_FOUND (no team):
 * HTTP/1.1 404 Not Found
 * {
 *   "code": "NOT_FOUND",
 *   "message": "No tournament with this id exists"
 * }
 *
 * @apiErrorExample {json} Error Response - NOT_FOUND (team not registered):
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
 * @apiDescription Retrieve all members who have registered for the specified tournament.
 *
 * @apiParam {Number} id The unique ID of the tournament for which you want to retrieve the members.
 *
 * @apiSuccess (Success 200) 200 OK The list of all members for the specified tournament.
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
 * @apiError (Error 400) VALIDATION_FAILED Error message due to Joi validation failure.
 * @apiError (Error 404) NOT_FOUND The specified tournament does not exist.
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
 * @apiDescription Retrieve specific information about a member who has registered for a tournament.
 *
 * @apiParam {Number} id The unique ID of the tournament for which you want to retrieve the member's information.
 * @apiParam {Number} memberId The unique ID of the member within the tournament.
 *
 * @apiSuccess (Success 200) 200 OK The details of the specified member in the tournament.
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
 * @apiError (Error 400) VALIDATION_FAILED Error message due to Joi validation failure.
 * @apiError (Error 404) NOT_FOUND The specified member or tournament does not exist.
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
 * @apiDescription Register a member for a specific tournament.
 *
 * @apiParam {Number} id The unique ID of the tournament in which you want to register the member.
 *
 * @apiSuccess (Success 201) 201 Created The details of the member after successful registration in the tournament.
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
 * @apiError (Error 400) VALIDATION_FAILED Error message due to Joi validation failure.
 * @apiError (Error 404) NOT_FOUND The specified tournament does not exist.
 * @apiError (Error 401) UNAUTHORIZED Error message due to expired or not logged-in session.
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
 * @api {delete} /tournaments/:id/members/:memberId Check Member Out of Tournament
 * @apiName CheckMemberOutOfTournament
 * @apiGroup MemberTournament
 * @apiVersion 1.0.0
 * @apiDescription Remove a member from a specific tournament.
 *
 * @apiParam {Number} id The unique ID of the tournament from which the member should be removed.
 * @apiParam {Number} memberId The unique ID of the member to be removed from the tournament.
 *
 * @apiSuccess (Success 200) 200 OK Confirmation that the member has been successfully removed from the tournament.
 *
 * @apiSuccessExample {json} Success Response:
 * HTTP/1.1 200 OK
 * {
 *   "message": "Member successfully checked out of tournament"
 * }
 *
 * @apiError (Error 400) VALIDATION_FAILED Error message due to Joi validation failure.
 * @apiError (Error 404) NOT_FOUND The specified tournament or member does not exist.
 * @apiError (Error 401) UNAUTHORIZED Error message due to expired or not logged-in session.
 *
 * @apiErrorExample {json} Error Response - VALIDATION_FAILED:
 * HTTP/1.1 400 Bad Request
 * {
 *   "code": "VALIDATION_FAILED",
 *   "message": "'id' must be a positive integer"
 * }
 *
 * @apiErrorExample {json} Error Response - NOT_FOUND (Tournament):
 * HTTP/1.1 404 Not Found
 * {
 *   "code": "NOT_FOUND",
 *   "message": "No tournament with this id exists"
 * }
 *
 * @apiErrorExample {json} Error Response - NOT_FOUND (Member):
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
