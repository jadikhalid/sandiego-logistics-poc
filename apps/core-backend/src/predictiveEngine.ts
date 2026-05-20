import { prisma } from "database";

/**
 * Prédit la demande de stock d'un produit pour les 7 prochains jours
 * Algorithme : Moyenne pondérée des 3 dernières semaines
 */
export async function predictProductDemand(productId: string): Promise<{
  predictedQuantity: number;
  confidenceScore: number;
  reason: string;
}> {
  // 1. Récupérer l'historique des ventes trié par date décroissante
  const history = await prisma.salesHistory.findMany({
    where: { productId },
    orderBy: { date: "desc" },
    take: 21, // Historique sur les 21 derniers jours (3 semaines)
  });

  // Si pas assez de données pour le PoC, on applique une simulation de secours (fallback)
  if (history.length < 7) {
    return {
      predictedQuantity: 45, // Valeur arbitraire de secours pour le PoC
      confidenceScore: 0.3,
      reason:
        "Données historiques insuffisantes (< 7 jours). Modèle basé sur une estimation globale.",
    };
  }

  // 2. Découper en tranches de 7 jours
  const week1 = history
    .slice(0, 7)
    .reduce((sum, item) => sum + item.quantity, 0);
  const week2 = history
    .slice(7, 14)
    .reduce((sum, item) => sum + item.quantity, 0);
  const week3 = history
    .slice(14, 21)
    .reduce((sum, item) => sum + item.quantity, 0);

  /**
   * Application des coefficients de pondération :
   * La semaine la plus récente (Semaine 1) compte pour 50% (0.5)
   * La semaine intermédiaire (Semaine 2) compte pour 30% (0.3)
   * La semaine la plus ancienne (Semaine 3) compte pour 20% (0.2)
   */
  const predictedQuantity = Math.round(week1 * 0.5 + week2 * 0.3 + week3 * 0.2);

  // Calcul d'un score de confiance basique basé sur la variance
  const mean = (week1 + week2 + week3) / 3;
  const variance =
    (Math.pow(week1 - mean, 2) +
      Math.pow(week2 - mean, 2) +
      Math.pow(week3 - mean, 2)) /
    3;
  const standardDeviation = Math.sqrt(variance);

  // Plus l'écart-type est faible par rapport à la moyenne, plus la demande est stable, donc confiance élevée
  let confidenceScore = 1 - standardDeviation / (mean || 1);
  confidenceScore = Math.max(0.1, Math.min(0.95, confidenceScore)); // Encapsuler entre 10% et 95%

  return {
    predictedQuantity,
    confidenceScore: parseFloat(confidenceScore.toFixed(2)),
    reason: `Calcul basé sur un modèle de moyenne mobile pondérée. Stabilité des ventes observée sur 21 jours.`,
  };
}
