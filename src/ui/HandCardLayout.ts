export interface CardLayoutTransform {
  translateX: number;
  translateY: number;
  rotateDeg: number;
  zIndex: number;
  scale: number;
}

export class HandCardLayout {
  public static calculateTransforms(
    cardsCount: number,
    hoveredIndex: number = -1,
    viewportWidth: number = typeof window !== 'undefined' ? window.innerWidth : 1440
  ): CardLayoutTransform[] {
    if (cardsCount <= 0) return [];
    const viewportHeight = typeof window !== 'undefined' ? window.innerHeight : 900;
    const cardWidth = Math.max(104, Math.min(172, Math.round(Math.min(viewportWidth * 0.105, viewportHeight * 0.18))));
    const idealGap = Math.round(cardWidth * 0.125); // Balanced spacing proportional to card size
    const maxHandSpan = Math.min(viewportWidth * 0.74, 1120);
    const naturalWidth = cardsCount * cardWidth + Math.max(0, cardsCount - 1) * idealGap;
    let step = cardWidth + idealGap;
    if (cardsCount > 1 && naturalWidth > maxHandSpan) {
      // Smooth compression for 7..10+ cards, keeping at least 62% of each card visible
      const compressedStep = (maxHandSpan - cardWidth) / (cardsCount - 1);
      step = Math.max(cardWidth * 0.62, compressedStep);
    }
    const mid = (cardsCount - 1) / 2;
    const maxArcAngle = Math.min(4.5, cardsCount * 0.65);
    const maxArcDrop = Math.min(16, cardsCount * 2.0);
    const hoverLift = Math.round(cardWidth * 0.33);
    const neighborPush = Math.round(cardWidth * 0.15);
    return Array.from({ length: cardsCount }, (_, i) => {
      const offsetIndex = i - mid;
      const norm = cardsCount > 1 ? offsetIndex / mid : 0; // -1 to +1
      let translateX = Math.round(offsetIndex * step);
      let translateY = Math.round(norm * norm * maxArcDrop);
      let rotateDeg = Math.round(norm * maxArcAngle * 10) / 10;
      let zIndex = 10 + i;
      let scale = 1.0;
      if (hoveredIndex >= 0 && hoveredIndex < cardsCount) {
        if (i === hoveredIndex) {
          translateY -= hoverLift;
          rotateDeg = 0;
          zIndex = 100;
          scale = 1.16;
        } else if (i < hoveredIndex) {
          translateX -= neighborPush;
        } else {
          translateX += neighborPush;
        }
      }
      return { translateX, translateY, rotateDeg, zIndex, scale };
    });
  }
}
