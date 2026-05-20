import "dotenv/config";
import express, { type Request, type Response } from "express";
import { prisma } from "database";
import { predictProductDemand } from "./predictiveEngine.js";
import { searchSemanticKnowledge } from "./searchService.js";

const app = express();
const PORT = process.env.PORT || 4000;

app.use(express.json());

// 1. Endpoint : Statut des stocks + Analyse prédictive
app.get("/api/inventory/status", async (req: Request, res: Response) => {
  try {
    // Récupérer tous les produits avec leurs stocks par entrepôt
    const products = await prisma.product.findMany({
      include: {
        stocks: { include: { warehouse: true } },
      },
    });

    const inventoryReport = await Promise.all(
      products.map(async (product) => {
        // Intégration du moteur prédictif pour chaque produit
        const prediction = await predictProductDemand(product.id);

        // Calcul du stock total toutes plateformes confondues
        const totalStock = product.stocks.reduce(
          (sum, item) => sum + item.quantity,
          0,
        );

        // Alerte si la prédiction de la demande dépasse le stock disponible
        const requiresRestock = totalStock < prediction.predictedQuantity;

        return {
          id: product.id,
          sku: product.sku,
          name: product.name,
          currentTotalStock: totalStock,
          predictedDemandNext7Days: prediction.predictedQuantity,
          confidence: prediction.confidenceScore,
          requiresRestock,
          breakdown: product.stocks.map((s) => ({
            warehouse: s.warehouse.name,
            quantity: s.quantity,
            alertLevel: s.alertLevel,
          })),
        };
      }),
    );

    res.json(inventoryReport);
  } catch (error) {
    console.error("Erreur inventory status:", error);
    res
      .status(500)
      .json({
        error: "Erreur interne du serveur lors de l'analyse des stocks",
      });
  }
});

// 2. Endpoint : Recherche sémantique RAG sur la doc technique
app.post("/api/search/technical", async (req: Request, res: Response) => {
  const { query } = req.body;
  if (!query) {
    return res
      .status(400)
      .json({ error: "Le paramètre 'query' est obligatoire." });
  }

  try {
    const results = await searchSemanticKnowledge(query);
    res.json({ query, results });
  } catch (error) {
    console.error("Erreur search semantic:", error);
    res.status(500).json({ error: "Échec de la recherche sémantique" });
  }
});

// 3. Endpoint : Simulation d'interconnexion de commande (Décrémentation de stock à San Diego)
app.post("/api/orders/simulate", async (req: Request, res: Response) => {
  const { sku, quantity, warehouseCode } = req.body;

  if (!sku || !quantity || !warehouseCode) {
    return res
      .status(400)
      .json({ error: "Champs requis : sku, quantity, warehouseCode" });
  }

  try {
    // Trouver l'entrepôt et le produit
    const warehouse = await prisma.warehouse.findUnique({
      where: { code: warehouseCode },
    });
    const product = await prisma.product.findUnique({ where: { sku } });

    if (!warehouse || !product) {
      return res
        .status(404)
        .json({ error: "Entrepôt ou Produit introuvable." });
    }

    // Mettre à jour le stock (simulation d'une commande traitée)
    const updatedStock = await prisma.stock.update({
      where: {
        productId_warehouseId: {
          productId: product.id,
          warehouseId: warehouse.id,
        },
      },
      data: {
        quantity: { decrement: parseInt(quantity) },
      },
    });

    res.json({
      message: `Commande simulée reçue de San Diego. Stock mis à jour.`,
      sku,
      warehouse: warehouse.name,
      newQuantity: updatedStock.quantity,
    });
  } catch (error) {
    console.error("Erreur simulation commande:", error);
    res
      .status(500)
      .json({ error: "Erreur lors de la mise à jour logistique." });
  }
});

app.listen(PORT, () => {
  console.log(`📡 Core-Backend opérationnel sur le port ${PORT}`);
});
