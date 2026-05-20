import { Pinecone } from "@pinecone-database/pinecone";
import OpenAI from "openai";
import * as dotenv from "dotenv";

dotenv.config();

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const pc = new Pinecone({ apiKey: process.env.PINECONE_API_KEY || "" });
const indexName = process.env.PINECONE_INDEX || "sandiego-tech-doc";

// Exemple de documentation technique à ingérer (Simulée pour le PoC)
const technicalDocuments = [
  {
    id: "doc-1",
    text: "Le protocole de tri à l'entrepôt de San Diego exige que toutes les commandes 'Urgent' soient traitées dans la zone A. Les colis doivent être étiquetés avec un code-barres 2D avant 14h00 PST pour garantir l'expédition le jour même.",
    metadata: {
      source: "manuel-logistique-v2",
      location: "San Diego",
      category: "shipping",
    },
  },
  {
    id: "doc-2",
    text: "L'API de synchronisation des stocks accepte les requêtes POST sur /api/v1/inventory/sync. Un payload JSON contenant le SKU et la quantité réelle est obligatoire. Le système rejette les mises à jour si l'écart est supérieur à 50% sans validation managériale.",
    metadata: {
      source: "api-spec-internal",
      location: "Global",
      category: "api",
    },
  },
];

async function runIngestion() {
  console.log("🚀 Initialisation du pipeline d'ingestion vectorielle...");

  // 1. Accéder à l'index Pinecone (Assurez-vous qu'il est configuré en dimension 1533 ou 1536 selon le modèle)
  const index = pc.Index(indexName);

  for (const doc of technicalDocuments) {
    console.log(`\nProcessing document: ${doc.id}...`);

    // 2. Générer l'embedding avec le modèle recommandé par OpenAI (text-embedding-3-small)
    const embeddingResponse = await openai.embeddings.create({
      model: "text-embedding-3-small",
      input: doc.text,
      encoding_format: "float",
    });

    const vector = embeddingResponse.data[0]?.embedding;

    if (!vector) {
      throw new Error(
        `Impossible de générer l'embedding pour le document ${doc.id}`,
      );
    }

    // 3. Upsert (insertion/mise à jour) dans Pinecone
    await index.upsert({
      records: [
        {
          id: doc.id,
          values: vector,
          metadata: {
            text: doc.text, // On stocke le texte d'origine dans les métadonnées pour le récupérer lors de la recherche
            ...doc.metadata,
          },
        },
      ],
    });

    console.log(`✅ Document ${doc.id} synchronisé avec Pinecone.`);
  }

  console.log("\n🎯 Ingestion terminée avec succès !");
}

runIngestion().catch((err) => {
  console.error("❌ Erreur lors de l'ingestion :", err);
});
