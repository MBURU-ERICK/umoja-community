import { ArgumentsHost, Catch, ExceptionFilter } from '@nestjs/common';
import { mongo } from 'mongoose';
@Catch(mongo.MongoServerError)
export class DuplicateFilter implements ExceptionFilter {
  catch(error: mongo.MongoServerError, host: ArgumentsHost) {
    const duplicate = error.code === 11000;
    host.switchToHttp().getResponse().status(duplicate ? 409 : 500).json({statusCode: duplicate ? 409 : 500, message: duplicate ? 'A record with this unique value already exists' : 'Internal server error', error: duplicate ? 'Conflict' : 'Internal Server Error'});
  }
}
