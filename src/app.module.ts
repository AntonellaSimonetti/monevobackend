import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import mongooseAutopopulate from 'mongoose-autopopulate'; //import * as mongooseAutopopulate from 'mongoose-autopopulate';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DatabaseModule } from './modules/database/database.module';
import { HealthModule } from './health/health.module';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { ExpensesModule } from './modules/expenses/expenses.module';
import { ChallengesModule } from './modules/challenges/challenges.module';
import { InternalTransactionModule } from './modules/internal-transaction/internal-transaction.module';
import { ItemsModule } from './modules/items/items.module';
import { SandboxModule } from './modules/sandbox/sandbox.module';
import databaseConfig from './config/database.config';
import { ThrottlerModule } from '@nestjs/throttler';
import { ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';


@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
      load: [databaseConfig],
    }),
    ThrottlerModule.forRoot([{
      ttl: 60, // tiempo de vida del límite (en segundos)
      limit: 5, // máximo de requests por IP en ese tiempo
    }]),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => {
        const dbConfig = configService.get('database');
        return {
          uri: dbConfig.uri,
          connectionFactory: (connection) => {
            connection.plugin(mongooseAutopopulate);
            return connection;
          },
        };
      },
    }),
    DatabaseModule,
    HealthModule,
    AuthModule,
    UsersModule,
    ExpensesModule,
    ChallengesModule,
    InternalTransactionModule,
    ItemsModule,
    SandboxModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
