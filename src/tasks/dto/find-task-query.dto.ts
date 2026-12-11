import {
  IsString,
  Matches,
  IsBoolean,
  ValidateIf,
  IsIn,
  IsInt,
  Min,
  Max,
} from 'class-validator'
import { Transform, TransformFnParams } from 'class-transformer'

const transformQueryToInt = ({ value }: TransformFnParams): number | unknown =>
  typeof value === 'string' && /^\d+$/.test(value) ? Number(value) : value

export class FindTaskQueryDto {
  @ValidateIf((_dto, value) => value !== undefined)
  @IsString()
  @Matches(/\S/)
  title?: string

  @Transform(({ value }) => {
    if (value === 'true') return true
    if (value === 'false') return false
    return value
  })
  @ValidateIf((_dto, value) => value !== undefined)
  @IsBoolean()
  completed?: boolean

  @ValidateIf((_dto, value) => value !== undefined)
  @IsIn(['asc', 'desc'])
  sort?: 'asc' | 'desc'

  @Transform(transformQueryToInt)
  @ValidateIf((_dto, value) => value !== undefined)
  @IsInt()
  @Min(1)
  page?: number

  @Transform(transformQueryToInt)
  @ValidateIf((_dto, value) => value !== undefined)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number
}
