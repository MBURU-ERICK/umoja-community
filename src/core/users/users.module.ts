import { Module, Injectable, Controller, Post, Get, Body, Param, NotFoundException } from '@nestjs/common';
import { InjectModel, MongooseModule } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserSchema } from './user.schema';
import { CreateUserDto } from './user.dto';
import { ObjectIdPipe } from '../../common/object-id.pipe';
@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private readonly users: Model<User>) {}
  async create(dto: CreateUserDto) { return this.users.create(dto); }
  async findOne(id: string) {
    const user = await this.users.findById(id).exec();
    if (!user) throw new NotFoundException('User not found');
    return user;
  }
}
@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}
  @Post() create(@Body() dto: CreateUserDto) { return this.users.create(dto); }
  @Get(':id') findOne(@Param('id', ObjectIdPipe) id: string) { return this.users.findOne(id); }
}
@Module({ imports: [MongooseModule.forFeature([{name: User.name, schema: UserSchema}])], providers: [UsersService], controllers: [UsersController], exports: [UsersService] })
export class UsersModule {}
