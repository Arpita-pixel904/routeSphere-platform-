import { Router } from "express";
import { store } from "../store/memoryStore.js";
import { retrieveGroundedContext } from "../rag/vectorRetriever.js";

const router = Router();

router.post("/retrieve", (req, res) => {
  const { query, topK } = req.body || {};
  if (!query || String(query).trim().length < 2) {
    return res.status(400).json({ error: "Query string is required" });
  }

  const context = retrieveGroundedContext(String(query), store, Number(topK) || 2);
  return res.json({
    query,
    retrievedCount: context.sopChunks.length + context.liveShipments.length,
    data: context,
  });
});

export default router;