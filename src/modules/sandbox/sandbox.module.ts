import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { SandboxController } from './sandbox.controller';
import { SandboxService } from './sandbox.service';
import { Enemy, EnemySchema } from './schemas/enemy.schema';
import { Battle, BattleSchema } from './schemas/battle.schema';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Enemy.name, schema: EnemySchema },
      { name: Battle.name, schema: BattleSchema },
    ]),
  ],
  controllers: [SandboxController],
  providers: [SandboxService],
  exports: [SandboxService],
})
export class SandboxModule {}