import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
@Injectable()
export class ObjectIdPipe implements PipeTransform<string, string> {
  transform(value: string): string {
    if (typeof value !== 'string' || !/^[a-fA-F0-9]{24}$/.test(value)) throw new BadRequestException('Invalid ObjectId');
    return value;
  }
}
