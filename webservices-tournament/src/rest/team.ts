// src/rest/transaction.ts
import Router from '@koa/router';
import * as TeamService from '../service/team';
import type { KoaContext, KoaRouter, TournamentAppContext, TournamentAppState } from '../types/koa';
import type { CreateTeamRequest,
  CreateTeamResponse,
  GetAllTeamsResponse,
  GetTeamByIdResponse,
  UpdateTeamRequest,
  UpdateTeamResponse,
} from '../types/team';
import type { IdParams } from '../types/common';
import validate from '../core/validation';
// import { requireAuthentication } from '../core/auth';
import * as memberService from '../service/member';
import type { CheckOutMemberInTeamResponse, GetMembersByTeamIdResponse, 
  GetSpecificMemberByTeamIdResponse, 
  RegisterMemberInTeamRequest, 
  RegisterMemberInTeamResponse, 
  UpdateMemberInTeamRequest,
  UpdateMemberInTeamResponse} from '../types/member';
import Joi from 'joi';
import { requireAuthentication } from '../core/auth';

/**
 * @api {get} /api/teams Get All Teams
 * @apiName GetAllTeams
 * @apiGroup Teams
 * @apiVersion 1.0.0
 * 
 * @apiHeader {String} Authorization Bearer token. (Optioneel, je hoeft niet ingelogd te zijn voor toegang)
 * 
 * @apiSuccess {Object[]} items List of all teams.
 * @apiSuccess {Number} items.id The unique ID of the team.
 * @apiSuccess {String} items.name The name of the team.
 * @apiSuccessExample {json} Success Response:
 * {
 *   "items": [
 *     {
 *       "id": 1,
 *       "name": "Adeleric"
 *     },
 *     {
 *       "id": 2,
 *       "name": "Faze"
 *     },
 *     {
 *       "id": 3,
 *       "name": "Harde kern"
 *     }
 *   ]
 * }
 * 
 * @apiError {String} code Validation error.
 * @apiError {String} message You must provide valid data (Joi validation error).
 * @apiErrorExample {json} Error Response:
 * {
 *   "code": "400",
 *   "message": "Validation error"
 * }
 */

const getAllTeams = async (ctx: KoaContext<GetAllTeamsResponse>) => {
  const Team = await TeamService.getAll();
  ctx.body = {
    items: Team,
  };
};

getAllTeams.validationSheme = null;

/**
 * @api {post} /api/teams Create a New Team
 * @apiName CreateTeam
 * @apiGroup Teams
 * @apiVersion 1.0.0
 * 
 * @apiHeader {String} Authorization Bearer token. The token of the logged-in user.
 * 
 * @apiBody {String} name Name of the new team (min 3, max 30 characters).
 * 
 * @apiSuccess {Number} id The unique ID of the created team.
 * @apiSuccess {String} name The name of the created team.
 * @apiSuccessExample {json} Success Response:
 * {
 *   "id": 4,
 *   "name": "TeamGiel"
 * }
 * 
 * @apiError {String} code Unauthorized error code.
 * @apiError {String} message You are not logged in or your token has expired.
 * @apiErrorExample {json} Error Response (Unauthorized):
 * {
 *   "code": "UNAUTHORIZED",
 *   "message": "You are not logged in or your token has expired."
 * }
 * 
 * @apiError {String} code Validation error code.
 * @apiError {String} message You must provide a valid team name (min 3, max 30 characters).
 * @apiErrorExample {json} Error Response (Validation):
 * {
 *   "code": "VALIDATION_ERROR",
 *   "message": "The team name must be between 3 and 30 characters long."
 * }
 * 
 * @apiDescription
 * When a logged-in member creates a new team, they are automatically added to the team as an "Admin".
 * 
 * @apiPermission user
 */

const createTeams = async (
  ctx: KoaContext<CreateTeamResponse, void, CreateTeamRequest> ) => {
  const newTeam = await TeamService.create({
    ...ctx.request.body});
  
  const memberId = ctx.state.session.memberId;

  await memberService.registerMemberInTeam(newTeam.id,memberId, 'Admin');
  ctx.status = 201;
  ctx.body = newTeam;
};

createTeams.validationSheme = {
  body: {
    name: Joi.string().min(3).max(30),
  },
};

/**
 * @api {get} /api/teams/:id Get Team by ID
 * @apiName GetTeamById
 * @apiGroup Teams
 * @apiVersion 1.0.0
 * 
 * @apiParam {Number} id The unique ID of the team.
 * 
 * @apiSuccess {Number} id The unique ID of the team.
 * @apiSuccess {String} name The name of the team.
 * @apiSuccessExample {json} Success Response:
 * {
 *   "id": 4,
 *   "name": "TeamGiel"
 * }
 * 
 * @apiError {String} code Validation error code.
 * @apiError {String} message The team ID must be a positive integer.
 * @apiErrorExample {json} Error Response (Validation):
 * {
 *   "code": "VALIDATION_ERROR",
 *   "message": "The team ID must be a positive integer."
 * }
 * 
 * @apiDescription
 * This endpoint fetches details of a team based on its unique ID.
 * 
 * @apiPermission public
 */
const getTeamsById = async (ctx: KoaContext<GetTeamByIdResponse, IdParams>) => {
  ctx.body = await TeamService.getById(Number(ctx.params.id));
};

getTeamsById.validationSheme = {
  params: {
    id: Joi.number().integer().positive(),
  },
};

/**
 * @api {put} /api/teams/:id Update Team by ID
 * @apiName UpdateTeamById
 * @apiGroup Teams
 * @apiVersion 1.0.0
 * 
 * @apiParam {Number} id The unique ID of the team to be updated.
 * 
 * @apiParam {String} name The new name for the team (3-30 characters).
 * 
 * @apiSuccess {Number} id The unique ID of the updated team.
 * @apiSuccess {String} name The updated name of the team.
 * @apiSuccessExample {json} Success Response:
 * {
 *   "id": 1,
 *   "name": "Testing"
 * }
 * 
 * @apiError {String} code Validation error code.
 * @apiError {String} message Error message.
 * 
 * @apiErrorExample {json} Error Response (Validation):
 * {
 *   "code": "VALIDATION_ERROR",
 *   "message": "The team ID must be a positive integer."
 * }
 *
 * @apiErrorExample {json} Error Response (NOT_FOUND):
 * {
 *   "code": "NOT_FOUND",
 *   "message": "The member is not part of this team."
 * }
 *
 * @apiErrorExample {json} Error Response (FORBIDDEN):
 * {
 *   "code": "FORBIDDEN",
 *   "message": "You are not authorized to perform this action."
 * }
 *
 * @apiErrorExample {json} Error Response (UNAUTHORIZED):
 * {
 *   "code": "UNAUTHORIZED",
 *   "message": "You are not logged in or your token has expired."
 * }
 *
 * @apiErrorExample {json} Error Response (TEAM_NAME_EXISTS):
 * {
 *   "code": "TEAM_NAME_EXISTS",
 *   "message": "A team with the name 'TeamName' already exists."
 * }
 *
 * @apiDescription
 * This endpoint allows a logged-in member to update the name of a team they belong to.
 * A member can only update a team they are part of and must have sufficient permissions (e.g., 'Admin').
 * Additionally, the new team name must be unique; if the name already exists for another team, the request will fail.
 * 
 * @apiPermission authenticated
 */
const updateTeamsById = async (
  ctx: KoaContext<UpdateTeamResponse,IdParams,UpdateTeamRequest> ) => {
  ctx.body = await TeamService.updateById(
    Number(ctx.params.id),ctx.state.session.memberId,{...ctx.request.body,
    });
};

updateTeamsById.validationSheme = {
  params: {
    id: Joi.number().integer().positive(),
  },
  body: {
    name: Joi.string().min(3).max(30),
  },
};

/**
 * @api {delete} /api/teams/:id Delete Team by ID
 * @apiName DeleteTeamById
 * @apiGroup Teams
 * @apiVersion 1.0.0
 * 
 * @apiParam {Number} id The unique ID of the team to be deleted.
 * 
 * @apiSuccess {String} message Confirmation message indicating the team was successfully deleted.
 * @apiSuccessExample {json} Success Response:
 * HTTP/1.1 204 No Content
 * 
 * @apiError {String} code Validation error code.
 * @apiError {String} message Error message.
 * 
 * @apiErrorExample {json} Error Response (Validation):
 * {
 *   "code": "VALIDATION_ERROR",
 *   "message": "The team ID must be a positive integer."
 * }
 *
 * @apiErrorExample {json} Error Response (NOT_FOUND):
 * {
 *   "code": "NOT_FOUND",
 *   "message": "The member is not part of this team."
 * }
 *
 * @apiErrorExample {json} Error Response (FORBIDDEN):
 * {
 *   "code": "FORBIDDEN",
 *   "message": "You are not authorized to perform this action."
 * }
 *
 * @apiErrorExample {json} Error Response (UNAUTHORIZED):
 * {
 *   "code": "UNAUTHORIZED",
 *   "message": "You are not logged in or your token has expired."
 * }
 *
 * @apiDescription
 * This endpoint allows a logged-in member to delete a team they are part of.
 * A member can only delete a team they belong to
 * and must have sufficient permissions (e.g., 'Admin').
 * If the member is not part of the team or does not have the right permissions,
 * the action will be forbidden. 
 * 
 * @apiPermission authenticated
 */

const deleteTeams = async (ctx: KoaContext<void, IdParams>) => {
  await TeamService.deleteById(Number(ctx.params.id), ctx.state.session.memberId);
  ctx.status = 204;
};

deleteTeams.validationSheme = {
  params: {
    id: Joi.number().integer().positive(),
  },
};

/**
 * @api {get} /teams/:id/members Get Members of a Team
 * @apiName GetMembersByTeamId
 * @apiGroup MemberTeam
 * @apiVersion 1.0.0
 * 
 * @apiParam {Number} id Team's unique ID.
 * 
 * @apiSuccess {Object[]} items List of team members.
 * @apiSuccess {Number} items.id The member's unique ID.
 * @apiSuccess {String} items.name The member's name.
 * @apiSuccess {String} items.email The member's email.
 * @apiSuccess {String} items.birthdate The member's birthdate.
 * @apiSuccess {String} items.type The type of the member (e.g., Player, Support).
 * @apiSuccess {String} items.regDate The registration date of the member.
 * 
 * @apiError {String} code "NOT_FOUND" The error code when no team with the provided id is found.
 * @apiError {String} message "No team with this id exists" The message for when the team does not exist.
 * 
 * @apiErrorExample {json} Error-Response:
 *   HTTP/1.1 404 Not Found
 *   {
 *     "code": "NOT_FOUND",
 *     "message": "No team with this id exists"
 *   }
 * 
 * @apiExample {json} Success-Response:
 *   HTTP/1.1 200 OK
 *   {
 *     "items": [
 *       {
 *         "id": 10,
 *         "name": "Mock Member 1",
 *         "email": "mock.member1@example.com",
 *         "birthdate": "1995-05-12T00:00:00.000Z",
 *         "type": "Player",
 *         "regDate": "2024-11-01T23:00:00.000Z"
 *       },
 *       {
 *         "id": 11,
 *         "name": "Mock Member 2",
 *         "email": "mock.member2@example.com",
 *         "birthdate": "1997-03-19T00:00:00.000Z",
 *         "type": "Support",
 *         "regDate": "2024-11-10T23:00:00.000Z"
 *       }
 *     ]
 *   }
 * 
 * @apiErrorExample {json} Error-Response:
 *   HTTP/1.1 404 Not Found
 *   {
 *     "code": "NOT_FOUND",
 *     "message": "No team with this id exists"
 *   }
 * 
 * @apiError {Object} joiValidation Validation errors related to request parameters.
 * 
 * @apiErrorExample {json} Validation-Error-Response:
 *   HTTP/1.1 400 Bad Request
 *   {
 *     "code": "BAD_REQUEST",
 *     "message": "Invalid team ID format"
 *   }
 */
const getMembersByTeamId = async (ctx: KoaContext<GetMembersByTeamIdResponse, IdParams>) => {
  const members = await memberService.getMembersByTeamId(Number(ctx.params.id));

  ctx.body = {
    items: members.items,
  };
};

getMembersByTeamId.validationSheme = {
  params: {
    id: Joi.number().integer().positive(),
  },
};

/**
 * @api {get} /teams/:id/members/:memberId Get Specific Member in a Team
 * @apiName GetSpecificMemberInTeam
 * @apiGroup MemberTeam
 * @apiVersion 1.0.0
 *
 * @apiParam {Number} id Team's unique ID.
 * @apiParam {Number} memberId Member's unique ID in the team.
 *
 * @apiSuccess {Number} id The member's unique ID.
 * @apiSuccess {String} name The member's name.
 * @apiSuccess {String} email The member's email.
 * @apiSuccess {String} birthdate The member's birthdate.
 * @apiSuccess {String} type The type of the member (e.g., Player, Support).
 * @apiSuccess {String} regDate The registration date of the member.
 *
 * @apiSuccessExample {json} Success-Response:
 *   HTTP/1.1 200 OK
 *   {
 *     "id": 15,
 *     "name": "Mock Member",
 *     "email": "mock.member@example.com",
 *     "birthdate": "2000-05-10T00:00:00.000Z",
 *     "type": "Player",
 *     "regDate": "2024-11-20T23:00:00.000Z"
 *   }
 *
 * @apiError {String} code "NOT_FOUND" The error code when no member with the given id exists in the team.
 * @apiError {String} message "No member with this id exists in the team" Message when the member is not found.
 *
 * @apiErrorExample {json} Member-Not-Found:
 *   HTTP/1.1 404 Not Found
 *   {
 *     "code": "NOT_FOUND",
 *     "message": "No member with this id exists in the team"
 *   }
 *
 * @apiError {String} code "NOT_FOUND" The error code when no team with the given id exists.
 * @apiError {String} message "No team with this id exists" Message when the team is not found.
 *
 * @apiErrorExample {json} Team-Not-Found:
 *   HTTP/1.1 404 Not Found
 *   {
 *     "code": "NOT_FOUND",
 *     "message": "No team with this id exists"
 *   }
 *
 * @apiError {Object} joiValidation Validation errors related to request parameters.
 *
 * @apiErrorExample {json} Validation-Error-Response:
 *   HTTP/1.1 400 Bad Request
 *   {
 *     "code": "BAD_REQUEST",
 *     "message": "Invalid input: id and memberId must be positive integers"
 *   }
 */

const getSpecificMemberInTeam = async (ctx: KoaContext<GetSpecificMemberByTeamIdResponse, 
  IdParams>) => {
  const { id: teamId, memberId } = ctx.params;

  ctx.body = await memberService.getSpecificMemberByTeamId(
    Number(teamId), 
    Number(memberId),
  );
};

getSpecificMemberInTeam.validationSheme = {
  params: {
    id: Joi.number().integer().positive(),
    memberId: Joi.number().integer().positive(),
  },
};

const registerMemberInTeam = async (
  ctx: KoaContext<RegisterMemberInTeamResponse, IdParams, RegisterMemberInTeamRequest>,
) => {
  const { type } = ctx.request.body;
  const teamID = Number(ctx.params.id);
  const memberId = ctx.state.session.memberId;

  const response = await memberService.registerMemberInTeam(teamID, 
    memberId, type);

  ctx.status = 201;
  ctx.body = response;
};

/**
 * @api {post} /teams/:id/members Register Member in a Team
 * @apiName RegisterMemberInTeam
 * @apiGroup MemberTeam
 * @apiVersion 1.0.0
 *
 * @apiParam {Number} id Team's unique ID (URL parameter).
 * @apiBody {String="Player","Coach","Manager","Support"} type Role of the member in the team.
 *
 * @apiSuccess {Number} id The member's unique ID.
 * @apiSuccess {String} name The member's name.
 * @apiSuccess {String} email The member's email address.
 * @apiSuccess {String} birthdate The member's birthdate in ISO format.
 * @apiSuccess {String} type The role of the member in the team.
 * @apiSuccess {String} regDate The registration date for the team membership.
 *
 * @apiSuccessExample {json} Success-Response:
 *   HTTP/1.1 201 Created
 *   {
 *     "id": 10,
 *     "name": "Mock User",
 *     "email": "mock.user@example.com",
 *     "birthdate": "1999-07-12T00:00:00.000Z",
 *     "type": "Player",
 *     "regDate": "2024-12-17T14:17:43.527Z"
 *   }
 *
 * @apiError {String} code "CONFLICT" Member is already part of the team.
 * @apiError {String} message "This member is already part of the team."
 *
 * @apiErrorExample {json} Member-Conflict:
 *   HTTP/1.1 409 Conflict
 *   {
 *     "code": "CONFLICT",
 *     "message": "This member is already part of the team."
 *   }
 *
 * @apiError {String} code "NOT_FOUND" The team with the given ID does not exist.
 * @apiError {String} message "No team with this id exists."
 *
 * @apiErrorExample {json} Team-Not-Found:
 *   HTTP/1.1 404 Not Found
 *   {
 *     "code": "NOT_FOUND",
 *     "message": "No team with this id exists."
 *   }
 *
 * @apiError {Object} joiValidation Validation errors related to the request body or parameters.
 *
 * @apiErrorExample {json} Validation-Error:
 *   HTTP/1.1 400 Bad Request
 *   {
 *     "code": "BAD_REQUEST",
 *     "message": "Validation error: 'type' must be one of [Player, Coach, Manager, Support]"
 *   }
 */

registerMemberInTeam.validationScheme = {
  params: {
    id: Joi.number().integer().positive(),
  },

  body: {
    type: Joi.string().valid('Player', 'Coach', 'Manager', 'Support'),
  },
};

/**
 * @api {put} /teams/:id/members/:memberId Update Member Role in Team
 * @apiName UpdateMemberInTeam
 * @apiGroup MemberTeam
 * @apiVersion 1.0.0
 *
 * @apiParam {Number} id Team's unique ID (URL parameter).
 * @apiParam {Number} memberId Member's unique ID (URL parameter).
 * @apiBody {String="Player","Coach","Manager","Support","Admin"} type New role of the member in the team.
 *
 * @apiSuccess {Number} id The member's unique ID.
 * @apiSuccess {String} name The member's name.
 * @apiSuccess {String} email The member's email address.
 * @apiSuccess {String} birthdate The member's birthdate in ISO format.
 * @apiSuccess {String} type The updated role of the member.
 * @apiSuccess {String} regDate The registration date for the team membership.
 *
 * @apiSuccessExample {json} Success-Response:
 *   HTTP/1.1 200 OK
 *   {
 *     "id": 15,
 *     "name": "Mock User",
 *     "email": "mock.user@example.com",
 *     "birthdate": "1998-05-22T00:00:00.000Z",
 *     "type": "Coach",
 *     "regDate": "2024-12-17T14:17:43.527Z"
 *   }
 *
 * @apiError {String} code "FORBIDDEN" You do not have permission to manage this team.
 * @apiError {String} message "You do not have permission to manage this team."
 *
 * @apiErrorExample {json} Forbidden-Error:
 *   HTTP/1.1 403 Forbidden
 *   {
 *     "code": "FORBIDDEN",
 *     "message": "You do not have permission to manage this team."
 *   }
 *
 * @apiError {String} code "NOT_FOUND" The team with the given ID does not exist.
 * @apiError {String} message "No team with this id exists."
 *
 * @apiErrorExample {json} Team-Not-Found:
 *   HTTP/1.1 404 Not Found
 *   {
 *     "code": "NOT_FOUND",
 *     "message": "No team with this id exists."
 *   }
 *
 * @apiError {String} code "NOT_FOUND" The member with the given ID does not exist in the team.
 * @apiError {String} message "No member with this id exists in the team."
 *
 * @apiErrorExample {json} Member-Not-Found:
 *   HTTP/1.1 404 Not Found
 *   {
 *     "code": "NOT_FOUND",
 *     "message": "No member with this id exists in the team."
 *   }
 *
 * @apiError {Object} joiValidation Validation errors related to the request body or parameters.
 *
 * @apiErrorExample {json} Validation-Error:
 *   HTTP/1.1 400 Bad Request
 *   {
 *     "code": "BAD_REQUEST",
 *     "message": "Validation error: 'type' must be one of [Player, Coach, Manager, Support, Admin]"
 *   }
 */

const updateMemberInTeam = async (
  ctx: KoaContext<UpdateMemberInTeamRequest, IdParams, UpdateMemberInTeamResponse>,
) => {
  const { id: teamId, memberId } = ctx.params;

  ctx.body = await memberService.updateMemberInTeam(Number(teamId),Number(memberId), ctx.request.body.type,
    ctx.state.session.memberId);
};

updateMemberInTeam.validationScheme = {
  params: {
    id: Joi.number().integer().positive(),
    memberId: Joi.number().integer().positive(),
  },

  body: {
    type: Joi.string().valid('Player', 'Coach', 'Manager', 'Support', 'Admin'),
  },
};

/**
 * @api {delete} /teams/:id/members/:memberId Remove Member from Team
 * @apiName CheckMemberOutOfTeam
 * @apiGroup MemberTeam
 * @apiVersion 1.0.0
 *
 * @apiDescription This endpoint allows a member to remove themselves from a team,
 *  or an admin to remove any member from the team.
 *
 * @apiParam {Number} id Team's unique ID (URL parameter).
 * @apiParam {Number} memberId Member's unique ID to be removed (URL parameter).
 *
 * @apiSuccess {String} message Confirmation message that the member was successfully removed.
 *
 * @apiSuccessExample {json} Success-Response:
 *   HTTP/1.1 200 OK
 *   {
 *     "message": "Member successfully deleted out of the team."
 *   }
 *
 * @apiError {String} code "FORBIDDEN" You are not allowed to remove other members.
 * @apiError {String} message "You are not allowed to remove other members."
 *
 * @apiErrorExample {json} Forbidden-Error:
 *   HTTP/1.1 403 Forbidden
 *   {
 *     "code": "FORBIDDEN",
 *     "message": "You are not allowed to remove other members."
 *   }
 *
 * @apiError {String} code "NOT_FOUND" The team with the given ID does not exist.
 * @apiError {String} message "No team with this id exists."
 *
 * @apiErrorExample {json} Team-Not-Found:
 *   HTTP/1.1 404 Not Found
 *   {
 *     "code": "NOT_FOUND",
 *     "message": "No team with this id exists."
 *   }
 *
 * @apiError {String} code "NOT_FOUND" The member does not exist in the team.
 * @apiError {String} message "No member with this id exists in the team."
 *
 * @apiErrorExample {json} Member-Not-Found:
 *   HTTP/1.1 404 Not Found
 *   {
 *     "code": "NOT_FOUND",
 *     "message": "No member with this id exists in the team."
 *   }
 *
 * @apiError {Object} joiValidation Validation errors related to the request parameters.
 *
 * @apiErrorExample {json} Validation-Error:
 *   HTTP/1.1 400 Bad Request
 *   {
 *     "code": "BAD_REQUEST",
 *     "message": "Validation error: 'id' must be a positive integer."
 *   }
 */

const checkMemberOutOfTeam = async (
  ctx: KoaContext<CheckOutMemberInTeamResponse, IdParams>,
) => {
  const { id: teamID, memberId } = ctx.params;

  const response = await memberService.checkMemberOutOfTeam(Number(teamID), 
    Number(memberId), ctx.state.session.memberId);

  ctx.status = 200;
  ctx.body = response;
};

checkMemberOutOfTeam.validationScheme = {
  params: {
    id: Joi.number().integer().positive(),
    memberId: Joi.number().integer().positive(),
  },
};

export default (parent: KoaRouter) => {
  const router = new Router<TournamentAppState,TournamentAppContext>({
    prefix: '/teams',
  });

  // router.use(requireAuthentication);

  router.get('/',validate(getAllTeams.validationSheme) ,getAllTeams);
  router.get('/:id', validate(getTeamsById.validationSheme),getTeamsById);
  router.post('/', requireAuthentication, validate(createTeams.validationSheme),createTeams);
  router.put('/:id', requireAuthentication, validate(updateTeamsById.validationSheme),updateTeamsById);
  router.delete('/:id', requireAuthentication, validate(deleteTeams.validationSheme),deleteTeams);
  // MemberTeam
  router.get('/:id/members',validate(getMembersByTeamId.validationSheme),getMembersByTeamId);
  router.get('/:id/members/:memberId', validate(getSpecificMemberInTeam.validationSheme), getSpecificMemberInTeam);
  router.post('/:id/members', requireAuthentication,
    validate(registerMemberInTeam.validationScheme),registerMemberInTeam);
  //
  router.put('/:id/members/:memberId', requireAuthentication
    ,validate(updateMemberInTeam.validationScheme),updateMemberInTeam);
  router.delete('/:id/members/:memberId', requireAuthentication, validate(checkMemberOutOfTeam.validationScheme)
    ,checkMemberOutOfTeam);

  parent.use(router.routes()).use(router.allowedMethods());
};
