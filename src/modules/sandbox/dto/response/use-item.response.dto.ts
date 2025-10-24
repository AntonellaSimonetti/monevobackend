export class UseItemResponseDto {
  itemEffect: {
    type: string;
    value: number;
  };
  playerHP?: number;
  enemyHP?: number;
  remainingItems: {
    healthPotions: number;
    poisonPotions: number;
  };
}