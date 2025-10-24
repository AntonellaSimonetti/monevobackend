import { IsNotEmpty, IsObject, ValidateNested, IsArray, IsString, IsNumber } from 'class-validator';
import { Type } from 'class-transformer';

class MonthlyEnemyDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsNumber()
  @IsNotEmpty()
  level: number;

  @IsNumber()
  @IsNotEmpty()
  hp: number;

  @IsNumber()
  @IsNotEmpty()
  atk: number;

  @IsArray()
  @IsString({ each: true })
  abilities: string[];

  @IsArray()
  @IsString({ each: true })
  rewards: string[];
}

export class StartBattleDto {
  @IsObject()
  @ValidateNested()
  @Type(() => MonthlyEnemyDto)
  monthlyEnemy: MonthlyEnemyDto;
}