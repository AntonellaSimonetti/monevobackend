import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { SandboxController } from './sandbox.controller';
import { SandboxService } from './sandbox.service';
import { Enemy, EnemySchema } from './schemas/enemy.schema';
import { Battle, BattleSchema } from './schemas/battle.schema';
import { UsersModule } from '../users/users.module';
import { BattleTransformer } from './transformers/battle.transformer';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Battle.name, schema: BattleSchema },
      { name: Enemy.name, schema: EnemySchema },
    ]),
  ],
  controllers: [SandboxController],
  providers: [SandboxService, BattleTransformer],
  exports: [SandboxService],
})
export class SandboxModule {}