export class AttackResponseDto {
  damage: number;
  playerHP: number;
  enemyHP: number;
  turnResult: {
    isPlayerTurn: boolean;
    log: string;
  };
  battleStatus: 'ONGOING' | 'PLAYER_WIN' | 'ENEMY_WIN';
}