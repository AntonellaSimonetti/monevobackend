import { Injectable } from '@nestjs/common';
import { Battle, BattleDocument } from '../schemas/battle.schema';
import { BattleResponseDto } from '../dto/response/battle.response.dto';
import { AttackResponseDto } from '../dto/response/attack.response.dto';
import { UseItemResponseDto } from '../dto/response/use-item.response.dto';

@Injectable()
export class BattleTransformer {
  toBattleResponse(battle: BattleDocument): BattleResponseDto {
    return {
      battleId: (battle as any)._id.toString(),
      player: battle.player,
      enemy: battle.enemy,
      turnState: {
        isPlayerTurn: battle.isPlayerTurn,
        log: battle.battleLog
      },
      items: battle.items
    };
  }

  toAttackResponse(battle: BattleDocument, damage: number): AttackResponseDto {
    return {
      damage,
      playerHP: battle.player.hp,
      enemyHP: battle.enemy.hp,
      turnResult: {
        isPlayerTurn: battle.isPlayerTurn,
        log: battle.battleLog[battle.battleLog.length - 1]
      },
      battleStatus: battle.status as 'ONGOING' | 'PLAYER_WIN' | 'ENEMY_WIN'
    };
  }

  toUseItemResponse(
    battle: BattleDocument,
    itemEffect: { type: string; value: number }
  ): UseItemResponseDto {
    return {
      itemEffect,
      playerHP: battle.player.hp,
      enemyHP: battle.enemy.hp,
      remainingItems: battle.items
    };
  }
} 