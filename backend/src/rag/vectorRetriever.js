import { LOGISTICS_SOP_DOCS } from "./knowledgeBase.js";

const VOCAB = [
  "cold",
  "chain",
  "reefer",
  "delay",
  "sla",
  "reroute",
  "capacity",
  "weight",
  "maintenance",
  "vehicle",
  "delivery",
  "pod",
  "signature",
  "corridor",
  "pune",
  "mumbai",
  "nashik",
  "nh60",
  "eta",
  "driver",
];

export function computeEmbedding(text) {
  const tokens = text.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/);
  const vec = VOCAB.map((term) => tokens.filter((t) => t.includes(term)).length);
  const norm = Math.sqrt(vec.reduce((acc, v) => acc + v * v, 0)) || 1;
  return vec.map((v) => Number((v / norm).toFixed(4)));
}

export function cosineSimilarity(vecA, vecB) {
  let dot = 0;
  for (let i = 0; i < vecA.length; i += 1) {
    dot += vecA[i] * vecB[i];
  }
  return dot;
}

const INDEXED_DOCS = LOGISTICS_SOP_DOCS.map((doc) => ({
  ...doc,
  embedding: computeEmbedding(`${doc.title} ${doc.category} ${doc.content}`),
}));

export function retrieveGroundedContext(query, store, topK = 2) {
  const queryVec = computeEmbedding(query);

  const rankedSops = INDEXED_DOCS.map((doc) => ({
    docId: doc.docId,
    category: doc.category,
    title: doc.title,
    content: doc.content,
    score: Number(cosineSimilarity(queryVec, doc.embedding).toFixed(4)),
  }))
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);

  const matchingShipments = store.shipments.filter((s) => {
    const q = query.toLowerCase();
    return (
      q.includes(s.id.toLowerCase()) ||
      (q.includes("delay") && s.status === "DELAYED") ||
      (q.includes("cold") && s.customerName.toLowerCase().includes("cold"))
    );
  });

  return {
    sopChunks: rankedSops,
    liveShipments: matchingShipments,
  };
}