import Router from '@koa/router';
import * as MemberService from '../service/member';
import type { KoaContext, KoaRouter, TournamentAppContext, TournamentAppState } from '../types/koa';
import type { RegisterMemberRequest,
  GetAllMembersResponse,
  GetMemberByIdResponse,
  UpdateMemberRequest,
  UpdateMemberResponse,
  LoginResponse,
  GetMemberRequest,
} from '../types/member';
import type { IdParams } from '../types/common';
import Joi from 'joi';
import validate from '../core/validation';
import { requireAuthentication, makeRequireRole } from '../core/auth';
import Role from '../core/roles';
import type { Next } from 'koa';
import { authDelay } from '../core/auth';

const checkMemberId = (ctx: KoaContext<unknown, GetMemberRequest>, next: Next) => {
  const { memberId, roles } = ctx.state.session;
  const { id } = ctx.params;

  // You can only get our own data unless you're an admin
  if (id !== 'me' && id !== memberId && !roles.includes(Role.ADMIN)) {
    return ctx.throw(
      403,
      'You are not allowed to view this members information',
      { code: 'FORBIDDEN' },
    );
  }
  return next();
};

/**
 * @api {get} /members Get All Members
 * @apiName GetAllMembers
 * @apiGroup Members
 * @apiVersion 1.0.0
 * 
 * @apiHeader {String} Authorization Bearer token.
 * 
 * @apiSuccess {Object[]} items List of members.
 * @apiSuccess {Number} items.id Member's unique ID.
 * @apiSuccess {String} items.name Member's name.
 * @apiSuccess {String} items.email Member's email.
 * @apiSuccess {String} items.birthdate Member's birthdate.
 * 
 * @apiError {String} code Forbidden error code.
 * @apiError {String} message You are not allowed to view this part of the application.
 * 
 * @apiExample {json} Request Example:
 *   GET /members
 *   Header: {
 *     Authorization: "Bearer <your_token>"
 *   }
 * 
 * @apiExample {json} Success Response:
 * {
 *   "items": [
 *     {
 *       "id": 1,
 *       "name": "John Doe",
 *       "email": "john.doe@example.com",
 *       "birthdate": "1985-07-15T00:00:00.000Z"
 *     },
 *     {
 *       "id": 2,
 *       "name": "Jane Smith",
 *       "email": "jane.smith@example.com",
 *       "birthdate": "1990-02-10T00:00:00.000Z"
 *     },
 *     {
 *       "id": 3,
 *       "name": "Alex Brown",
 *       "email": "alex.brown@example.com",
 *       "birthdate": "1980-05-25T00:00:00.000Z"
 *     }
 *   ]
 * }
 * 
 * @apiExample {json} Error Response (Forbidden):
 * {
 *   "code": "FORBIDDEN",
 *   "message": "You are not allowed to view this part of the application"
 * }
 */

const getAllMembers = async (ctx: KoaContext<GetAllMembersResponse>) => {
  const Member = await MemberService.getAll();
  ctx.body = {
    items: Member,
  };
};

getAllMembers.validationScheme = null;

/**
 * @api {post} /members Register Member
 * @apiName RegisterMember
 * @apiGroup Members
 * @apiVersion 1.0.0
 * 
 * 
 * @apiBody {String} name Member's name (alphanumeric, min length 3).
 * @apiBody {String} email Member's email (valid email format).
 * @apiBody {String} birthdate Member's birthdate (ISO format, date before now).
 * @apiBody {String} password Member's password (min length 12, max length 128, alphanumeric).
 * 
 * @apiSuccess {String} token JWT token returned after successful registration.
 * 
 * @apiError {String} code Error code, for example "FORBIDDEN" or "VALIDATION_ERROR".
 * @apiError {String} message Validation error message.
 * 
 * @apiExample {json} Request Example:
 *   POST api/members
 *   Body:
 *   {
 *     "name": "JohnDoe",
 *     "email": "john.doe@example.com",
 *     "birthdate": "1990-05-15T00:00:00.000Z",
 *     "password": "StrongPassword123!"
 *   }
 * 
 * @apiExample {json} Success Response Example:
 * {
 *   "token": "YOUR_JWT_TOKEN_HERE"
 * }
 * 
 * @apiExample {json} Validation Error Response Example:
 * {
 *   "code": "VALIDATION_ERROR",
 *   "message": "Invalid email format"
 * }
 * 
 * @apiExample {json} Forbidden Error Response Example (Not logged in or unauthorized):
 * {
 *   "code": "FORBIDDEN",
 *   "message": "You are not allowed to view this part of the application"
 * }
 */

const registerMembers = async (
  ctx: KoaContext<LoginResponse, void, RegisterMemberRequest> ) => {
  const token = await MemberService.register(ctx.request.body);

  ctx.status = 200;
  ctx.body = {token};
};

registerMembers.validationScheme = {
  body: {
    name: Joi.string()
      .alphanum()
      .min(3),
    email: Joi.string()
      .email({ minDomainSegments: 2, tlds: { allow: ['be','com', 'net'] } }),
    birthdate: Joi.date().iso().less('now'),
    password: Joi.string()
      .pattern(new RegExp('^[a-zA-Z0-9]{3,30}$')).min(12).max(128),
  },
};

/**
 * @api {get} /members/:id Get Member by ID
 * @apiName GetMemberById
 * @apiGroup Members
 * @apiVersion 1.0.0
 * 
 * @apiHeader {String} Authorization Bearer token.
 * 
 * @apiParam {String} id Member's unique ID or 'me' for the logged-in user.
 * 
 * @apiSuccess {Number} id Member's unique ID.
 * @apiSuccess {String} name Member's name.
 * @apiSuccess {String} email Member's email.
 * @apiSuccess {String} birthdate Member's birthdate.
 * 
 * @apiError {String} code Forbidden error code.
 * @apiError {String} message You are not allowed to view this member's information.
 * 
 * @apiExample {json} Request Example:
 *   GET /members/3
 *   Header: {
 *     Authorization: "Bearer <your_token>"
 *   }
 * 
 * @apiExample {json} Request Example for 'me':
 *   GET /members/me
 *   Header: {
 *     Authorization: "Bearer <your_token>"
 *   }
 * 
 * @apiExample {json} Success Response:
 * {
 *       "id": 3,
 *       "name": "Alex Brown",
 *       "email": "alex.brown@example.com",
 *       "birthdate": "1980-05-25T00:00:00.000Z"
 * }
 * 
 * @apiExample {json} Error Response (Forbidden):
 * {
 *   "code": "FORBIDDEN",
 *   "message": "You are not allowed to view this member's information"
 * }
 */

const getMembersById = async (ctx: KoaContext<GetMemberByIdResponse, GetMemberRequest>) => {
  const member = await MemberService.getById(
    ctx.params.id === 'me' ? ctx.state.session.memberId : ctx.params.id,
  );
  ctx.status = 200;
  ctx.body = member;
};

getMembersById.validationScheme = {
  params: {
    id: Joi.alternatives().try(
      Joi.number().integer().positive(),
      Joi.string().valid('me'),  
    )},
};

/**
 * @api {put} /members/:id Update Member Information
 * @apiName UpdateMemberById
 * @apiGroup Members
 * @apiVersion 1.0.0
 * 
 * @apiHeader {String} Authorization Bearer token.
 * 
 * @apiParam {String} id Member's unique ID to be updated.
 * 
 * @apiBody {String} [name] Member's new name (alphanumeric, min length 3).
 * @apiBody {String} [email] Member's new email (valid email format).
 * @apiBody {String} [password] Member's new password (min length 12, max length 128, alphanumeric).
 * 
 * @apiSuccess {Number} id Member's unique ID.
 * @apiSuccess {String} name Member's updated name.
 * @apiSuccess {String} email Member's updated email.
 * @apiSuccess {String} password Member's updated password.
 * 
 * @apiError {String} code Forbidden error code.
 * @apiError {String} message You are not allowed to update this member's information.
 * @apiError {String} code Validation error code.
 * @apiError {String} message Invalid data format or missing required fields.
 * 
 * @apiExample {json} Request Example:
 *   PUT /members/3
 *   Body:
 *   {
 *     "name": "AlexBrown",
 *     "email": "alex.brown@example.com",
 *     "password": "12345678"
 *   }
 *   Header: {
 *     Authorization: "Bearer <your_token>"
 *   }
 * 
 * @apiExample {json} Success Response:
 * {
 *   "id": 3,
 *   "name": "Alex Brown",
 *   "email": "alex.brown@example.com",
 *   "birthdate": "1980-05-25T00:00:00.000Z"
 * }
 * 
 * @apiExample {json} Error Response (Forbidden):
 * {
 *   "code": "FORBIDDEN",
 *   "message": "You are not allowed to update this member's information"
 * }
 * 
 * @apiExample {json} Validation Error Response:
 * {
 *   "code": "VALIDATION_ERROR",
 *   "message": "Invalid email format"
 * }
 */

const updateMembersById = async (
  ctx: KoaContext<UpdateMemberResponse,IdParams,UpdateMemberRequest> ) => {
  ctx.body = await MemberService.updateById(
    Number(ctx.params.id),{...ctx.request.body});
};

updateMembersById.validationScheme = {
  params: {
    id:Joi.number().integer().positive(),
  },
  body:{
    name: Joi.string()
      .alphanum()
      .min(3).optional(),
    email: Joi.string()
      .email({ minDomainSegments: 2, tlds: { allow: ['be','com', 'net'] } }).optional(),
    password: Joi.string()
      .pattern(new RegExp('^[a-zA-Z0-9]{3,30}$')).optional(),
  },
};

/**
 * @api {delete} /api/members/:id Delete Member
 * @apiName DeleteMember
 * @apiGroup Members
 * @apiVersion 1.0.0
 * 
 * @apiHeader {String} Authorization Bearer token.
 * 
 * @apiParam {Number} id The unique ID of the member to delete.
 * 
 * @apiSuccess {String} message Success message indicating the member was deleted.
 * @apiSuccessExample {json} Success Response:
 *   HTTP/1.1 204 No Content
 * 
 * @apiError {String} code Forbidden error code.
 * @apiError {String} message You are not allowed to delete this member's information.
 * @apiError {String} code Internal error.
 * @apiError {String} message Server error message.
 * 
 * @apiExample {json} Request Example:
 *   DELETE /api/members/3
 *   Header: {
 *     Authorization: "Bearer <your_token>"
 *   }
 * 
 * @apiExample {json} Error Response (Forbidden):
 * {
 *   "code": "FORBIDDEN",
 *   "message": "You are not allowed to delete this member's information"
 * }
 * 
 * @apiExample {json} Error Response (Server Error):
 * {
 *   "code": "SERVER_ERROR",
 *   "message": "An error occurred while deleting the member."
 * }
 */

const deleteMembers = async (ctx: KoaContext<void, IdParams>) => {
  await MemberService.deleteById(Number(ctx.params.id));
  ctx.status = 204;
};

deleteMembers.validationScheme = {
  params: {
    id:Joi.number().integer().positive(),
  },
};

export default (parent: KoaRouter) => {
  const router = new Router<TournamentAppState,TournamentAppContext>({
    prefix: '/members',
  });
  const requireAdmin = makeRequireRole(Role.ADMIN);

  router.get('/', requireAuthentication, requireAdmin,validate(getAllMembers.validationScheme),getAllMembers);
  router.post('/',authDelay,validate(registerMembers.validationScheme),registerMembers);
  router.get('/:id', requireAuthentication,validate(getMembersById.validationScheme),checkMemberId,getMembersById);
  router.put('/:id', requireAuthentication,
    validate(updateMembersById.validationScheme),checkMemberId,updateMembersById);
  router.delete('/:id', requireAuthentication,validate(deleteMembers.validationScheme),checkMemberId,deleteMembers);

  parent.use(router.routes()).use(router.allowedMethods());
};
