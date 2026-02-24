require('dotenv').config();
const express = require('express');
const multer = require('multer');
const fs = require('fs');
const axios = require('axios');
const natural = require('natural');
const { MongoClient } = require('mongodb');
const Tesseract = require('tesseract.js');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
const cors = require("cors");
const bodyParser = require('body-parser');

const app = express();
app.use(cors({ origin: "*" }));
app.use(bodyParser.json()); // Parse JSON request bodies
const upload = multer({ dest: 'uploads/' });

/* --------------------------
   MongoDB Setup
--------------------------- */
const uri = process.env.MONGO_URI;
const client = new MongoClient(uri);
let db;
client.connect().then(() => {
  db = client.db('plagiarism_db');
  console.log('✅ Connected to MongoDB');
});

/* --------------------------
   TF-IDF Setup
--------------------------- */
const tfidf = new natural.TfIdf();
const escapeRegExp = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/* --------------------------
   Utility: Extract text
--------------------------- */
const extractTextFromFile = async (file) => {
  const path = file.path;
  try {
    if (file.mimetype === 'application/pdf') {
      const buffer = fs.readFileSync(path);
      return (await pdfParse(buffer)).text;
    }
    if (file.mimetype.includes('wordprocessingml')) {
      return (await mammoth.extractRawText({ path })).value;
    }
    if (file.mimetype === 'text/plain') return fs.readFileSync(path, 'utf-8');
    if (['image/jpeg', 'image/png', 'image/jpg'].includes(file.mimetype)) {
      return (await Tesseract.recognize(path, 'eng')).data.text;
    }
    throw new Error('Unsupported file type');
  } finally {
    fs.unlink(path, () => { });
  }
};

/* --------------------------
   Utility: Cosine similarity
--------------------------- */
const cosineSimilarity = (v1, v2) => {
  const len = Math.max(v1.length, v2.length);
  let dot = 0, mag1 = 0, mag2 = 0;
  for (let i = 0; i < len; i++) {
    const a = v1[i] || 0, b = v2[i] || 0;
    dot += a * b; mag1 += a * a; mag2 += b * b;
  }
  return dot / (Math.sqrt(mag1) * Math.sqrt(mag2) || 1);
};

const calculateTfIdfVector = (text) => {
  const vec = [];
  tfidf.tfidfs(text, (i, measure) => vec.push(measure));
  return vec;
};

/* --------------------------
   Database-based Confidence
--------------------------- */
const calculateDBConfidence = async (textVec) => {
  const records = await db.collection('plagiarism_records').find({}).toArray();

  let similarities = [];

  for (const r of records) {
    tfidf.documents = [];
    tfidf.addDocument(r.text);

    const recordVec = calculateTfIdfVector(r.text);
    const sim = cosineSimilarity(textVec, recordVec) * 100;

    if (sim >= 50) similarities.push(sim);
  }

  if (similarities.length === 0) {
    return { confidence: 0, matches: 0 };
  }

  const avgSimilarity =
    similarities.reduce((a, b) => a + b, 0) / similarities.length;

  // Saturates confidence after 5 matching samples
  const saturationFactor = Math.min(similarities.length / 5, 1);

  return {
    confidence: Math.min(avgSimilarity * saturationFactor, 100),
    matches: similarities.length
  };
};

/* --------------------------
   Main Plagiarism Check Route
--------------------------- */
app.post('/check-plagiarism', upload.single('file'), async (req, res) => {
  try {
    let textInput = req.body.text || '';
    if (req.file) textInput = await extractTextFromFile(req.file);
    if (!textInput.trim()) return res.status(400).json({ error: 'No content to check' });

    const normalized = textInput.replace(/\s+/g, ' ').trim();

    // ----- 1. Google Search
    const searchRes = await axios.get('https://google-search72.p.rapidapi.com/search', {
      params: { q: normalized, num: "10" },
      headers: {
        "x-rapidapi-key": process.env.RAPIDAPI_KEY,
        "x-rapidapi-host": "google-search72.p.rapidapi.com"
      }
    });
    const results = searchRes.data.items || [];

    const highlightSnippet = (snippet, query) => {
      if (!snippet) return '';
      const words = query
        .split(/\s+/)
        .filter(Boolean)
        .map(word => escapeRegExp(word)); // escape special regex chars

      if (words.length === 0) return snippet;

      const regex = new RegExp(`(${words.join('|')})`, 'gi');

      // Wrap matches in a span
      return snippet.replace(regex, '<span class="highlighted">$1</span>');
    };

    tfidf.documents = [];
    tfidf.addDocument(normalized);
    results.forEach(r => {
      tfidf.addDocument(r.title || '');
      tfidf.addDocument(r.snippet || '');
    });

    const textVec = calculateTfIdfVector(normalized);
    const analyzed = results.map(r => {
      const snippetVec = calculateTfIdfVector(r.snippet || '');
      const sim = cosineSimilarity(textVec, snippetVec) * 100;
      return {
        ...r,
        snippetSimilarity: sim,
        highlightedSnippet: highlightSnippet(r.snippet || '', normalized),
        highlightedTitle: highlightSnippet(r.title || '', normalized)
      };
    });

    // ----- 3. Pick highest similarity
    const highest = analyzed.reduce((prev, curr) => curr.snippetSimilarity > prev.snippetSimilarity ? curr : prev, analyzed[0] || { snippetSimilarity: 0 });

    // ----- 4. Send to Python SVM API for semantic check
    const svmRes = await axios.post('https://plagiarism-svm-api-2-24-26.onrender.com/classify-text', {
      vector: textVec
    });
    const { decision, svmProbability } = svmRes.data;

    // ----- 5. DATABASE-BASED CONFIDENCE
    const {
      confidence: dbConfidence,
      matches: matchedSamples
    } = await calculateDBConfidence(textVec);

    const THRESHOLD = 50;

    let finalDecision = "Original";

    // 🔥 Rule A: Google snippet similarity
    if (highest.snippetSimilarity >= THRESHOLD) {
      finalDecision = "Plagiarized";
    }

    // 🔥 Rule B: Database confidence
    else if (dbConfidence >= THRESHOLD) {
      finalDecision = "Plagiarized";
    }

    // 🔥 Rule C: Semantic similarity flag
    else if (semanticFlag === true) {
      finalDecision = "Plagiarized";
    }

    // 🔥 Rule D: SVM probability fallback
    else if (svmProbability >= THRESHOLD) {
      finalDecision = "Plagiarized";
    }

    const finalConfidence = Math.max(
      highest.snippetSimilarity,
      dbConfidence,
      svmProbability
    );

    // ----- 5. Conditionally save record to MongoDB
    if (highest.snippetSimilarity >= 50) {
      await db.collection('plagiarism_records').insertOne({
        text: normalized,
        similarity: highest.snippetSimilarity,
        svmDecision: finalDecision,
        confidence: finalConfidence,
        matchedSamples,
        svmProbability,
        createdAt: new Date()
      });

      console.log("📥 Record inserted into database");
      console.log(`📝 Decision: ${finalDecision}`);
      console.log(`📊 Confidence: ${finalConfidence.toFixed(2)}%`);
    } else {
      console.log(`⛔ Record NOT inserted (similarity ${highest.snippetSimilarity.toFixed(2)}% < 50%)`);
    }

    // ----- 6. Compare against DB for future semantic detection
    const pastRecords = await db.collection('plagiarism_records').find({}).toArray();
    let semanticFlag = false;
    pastRecords.forEach(r => {
      const simVec = calculateTfIdfVector(r.text);
      const simScore = cosineSimilarity(textVec, simVec) * 100;
      if (simScore > 60) semanticFlag = true;
    });
    console.log(`🔍 Semantic similarity flag: ${semanticFlag}`);

    // ----- 7. Trigger SVM retraining (ONLY ONCE, AFTER semanticFlag is ready)
    try {
      const label =
        finalDecision === "Plagiarized" ? 1 : 0;

      await axios.post("https://plagiarism-svm-api-2-24-26.onrender.com/update-model", {
        X: [textVec],
        y: [label]
      });
      console.log("🔄 SVM model updated with new sample");
    } catch (err) {
      console.error("⚠️ Failed to update SVM model:", err.message);
    }

    res.json({
      plagiarismPercentage: highest.snippetSimilarity.toFixed(2),
      svmDecision: finalDecision,
      confidence: finalConfidence.toFixed(2),
      matchedSamples,
      semanticFlag,
      results: analyzed.sort((a, b) => b.snippetSimilarity - a.snippetSimilarity)
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

/* --------------------------
   Start Server
--------------------------- */
app.listen(5000, () => console.log('✅ Server running on http://localhost:5000'));
