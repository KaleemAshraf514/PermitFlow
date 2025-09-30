import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy, StrategyOptions } from 'passport-jwt';
import * as dotenv from 'dotenv';

dotenv.config();

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    const secret = process.env.JWT_SECRET;

    // This check makes our application safer AND solves the TypeScript error.
    if (!secret) {
      throw new Error('JWT_SECRET is not set in the .env file!');
    }

    const options: StrategyOptions = {
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: secret, // Now, TypeScript knows 'secret' is a string.
    };
    
    super(options);
  }

  async validate(payload: any) {
    return { userId: payload.sub, email: payload.email };
  }
}