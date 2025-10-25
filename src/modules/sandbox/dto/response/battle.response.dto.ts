export class BattleResponseDto {
  battleId: string;
  player: {
    hp: number;
    maxHp: number;
    atk: number;
  };
  enemy: {
    hp: number;
    maxHp: number;
    atk: number;
    name: string;
    level: number;
    abilities: string[];
    rewards: string[];
  };
  turnState: {
    isPlayerTurn: boolean;
    log: string[];
  };
  items: {
    healthPotions: number;
    poisonPotions: number;
  };
}