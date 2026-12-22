import { Transform } from 'class-transformer';
import { IsString, IsNotEmpty, IsOptional, MaxLength, IsMongoId } from 'class-validator';
const trim = ({ value }: { value: unknown }) => typeof value === 'string' ? value.trim() : value;
export class CreateCommunityDto {
  @Transform(trim) @IsString() @IsNotEmpty() @MaxLength(120)
  name!: string;
  @Transform(trim) @IsString() @IsNotEmpty() @MaxLength(2000)
  description!: string;
  @Transform(trim) @IsString() @IsNotEmpty() @MaxLength(80)
  type!: string;
}
export class SearchCommunitiesDto {
  @IsOptional() @IsString() @MaxLength(120)
  search?: string;
}

export class UpdateCommunityDto {
  @Transform(trim) @IsOptional() @IsString() @IsNotEmpty() @MaxLength(120) name?: string;
  @Transform(trim) @IsOptional() @IsString() @IsNotEmpty() @MaxLength(2000) description?: string;
  @Transform(trim) @IsOptional() @IsString() @IsNotEmpty() @MaxLength(80) type?: string;
}
