import config from 'config'; 
import type {
  JwtPayload,
  Secret,
  SignOptions,
  VerifyOptions,
} from 'jsonwebtoken';
import jwt from 'jsonwebtoken'; 
import util from 'node:util'; 
import type { Member } from '../types/member';

// 👇 1
const JWT_AUDIENCE = config.get<string>('auth.jwt.audience');
const JWT_SECRET = config.get<string>('auth.jwt.secret');
const JWT_ISSUER = config.get<string>('auth.jwt.issuer');
const JWT_EXPIRATION_INTERVAL = config.get<number>(
  'auth.jwt.expirationInterval',
);

const asyncjwtSign= util.promisify<JwtPayload,Secret,SignOptions,string>(jwt.sign);
const asyncJwtVerify = util.promisify<string,Secret,VerifyOptions,JwtPayload>(jwt.verify);

export const generateJWT = async(member:Member):Promise<string> => {
  const tokenData = {roles:member.roles};

  const signOptions : SignOptions ={
    audience:JWT_AUDIENCE,
    issuer: JWT_ISSUER,
    expiresIn: JWT_EXPIRATION_INTERVAL,
    subject: `${member.id}`,
  };

  return await asyncjwtSign(tokenData, JWT_SECRET, signOptions);
};

export const verifyJWT = async(authToken:string):Promise<JwtPayload> => {
  const verifyOptions: VerifyOptions ={
    audience:JWT_AUDIENCE,
    issuer: JWT_ISSUER,
  };

  return await asyncJwtVerify(authToken, JWT_SECRET, verifyOptions);
};
