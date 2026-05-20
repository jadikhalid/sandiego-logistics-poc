import { Pinecone } from "@pinecone-database/pinecone";
import OpenAI from "openai";
import * as dotenv from "dotenv";

dotenv.config();

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const pc = new Pinecone({ apiKey: process.env.PINECONE_API_KEY || "" });
const indexName = process.env.PINECONE_INDEX || "sandiego-tech-doc";

export async function searchSemanticKnowledge(
  query: string,
  limit: number = 2,
) {
  const index = pc.Index(indexName);

  // 1. Convertir la question de l'utilisateur en vecteur
  const embeddingResponse = await openai.embeddings.create({
    model: "text-embedding-3-small",
    input: query,
  });

  const queryVector = embeddingResponse.data[0]?.embedding;

  if (!queryVector) {
    throw new Error("Impossible de générer le vecteur pour la recherche.");
  }

  // 2. Interroger Pinecone pour trouver les morceaux de texte les plus proches
  const queryResponse = await index.query({
    vector: queryVector,
    topK: limit,
    includeMetadata: true,
  });

  // 3. Formater les résultats pertinents
  return queryResponse.matches.map((match) => ({
    id: match.id,
    score: match.score,
    text: match.metadata?.text || "",
    source: match.metadata?.source || "Inconnue",
  }));
}
