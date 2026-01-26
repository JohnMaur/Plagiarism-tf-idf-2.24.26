// // const axios = require("axios");
// // const express = require("express");
// // const bodyParser = require("body-parser");
// // const cors = require("cors");
// // const multer = require("multer");
// // const fs = require("fs");
// // const pdfParse = require("pdf-parse");
// // const docxParser = require("docx-parser");
// // const natural = require("natural");
// // require("dotenv").config();

// // const app = express();
// // const PORT = 5000;

// // app.use(cors({ origin: "*" }));
// // app.use(bodyParser.json());

// // const upload = multer({ dest: "uploads/" });

// // const tfidf = new natural.TfIdf();

// // const escapeRegExp = (string) =>
// //   string.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// // const extractTextFromFile = async (file) => {
// //   const filePath = file.path;
// //   try {
// //     if (file.mimetype === "application/pdf") {
// //       const dataBuffer = fs.readFileSync(filePath);
// //       return await pdfParse(dataBuffer).then((data) => data.text);
// //     } else if (file.mimetype.includes("word")) {
// //       return await new Promise((resolve, reject) => {
// //         docxParser.parseDocx(filePath, (err, data) => {
// //           if (err) reject(err);
// //           resolve(data);
// //         });
// //       });
// //     } else if (file.mimetype === "text/plain") {
// //       return fs.readFileSync(filePath, "utf-8");
// //     }
// //     throw new Error("Unsupported file type");
// //   } finally {
// //     try {
// //       fs.unlinkSync(filePath);
// //     } catch (err) {
// //       console.error("Error deleting file:", err.message);
// //     }
// //   }
// // };

// // const getCosineSimilarity = (vector1, vector2) => {
// //   const maxLength = Math.max(vector1.length, vector2.length);
// //   const extendedVector1 = Array.from({ length: maxLength }, (_, i) => vector1[i] || 0);
// //   const extendedVector2 = Array.from({ length: maxLength }, (_, i) => vector2[i] || 0);

// //   const dotProduct = extendedVector1.reduce((sum, val, i) => sum + val * extendedVector2[i], 0);
// //   const magnitude1 = Math.sqrt(extendedVector1.reduce((sum, val) => sum + val ** 2, 0));
// //   const magnitude2 = Math.sqrt(extendedVector2.reduce((sum, val) => sum + val ** 2, 0));

// //   return dotProduct / (magnitude1 * magnitude2 || 1);
// // };

// // const calculateTfIdfVector = (text) => {
// //   const vector = Array(tfidf.documents.length).fill(0);
// //   tfidf.tfidfs(text, (i, measure) => {
// //     vector[i] = measure;
// //   });
// //   return vector;
// // };

// // // Original plagiarism checking route
// // app.post("/check-plagiarism", upload.single("file"), async (req, res) => {
// //   const { text } = req.body;
// //   const file = req.file;
// //   let contentToCheck = text || "";

// //   try {
// //     if (file) {
// //       contentToCheck = await extractTextFromFile(file);
// //     }

// //     if (!contentToCheck.trim()) {
// //       return res.status(400).send({ error: "No valid content to check for plagiarism!" });
// //     }

// //     const normalizedText = contentToCheck.replace(/\s+/g, " ").trim();

// //     const options = {
// //       method: "GET",
// //       url: "https://google-search72.p.rapidapi.com/search",
// //       params: { q: normalizedText, lr: "en-US", num: "10" },
// //       headers: {
// //         "x-rapidapi-key": process.env.RAPIDAPI_KEY,
// //         "x-rapidapi-host": "google-search72.p.rapidapi.com",
// //       },
// //     };

// //     const response = await axios.request(options);
// //     const results = response.data.items || [];

// //     tfidf.addDocument(normalizedText);
// //     results.forEach((result) => {
// //       tfidf.addDocument(result.title);
// //       tfidf.addDocument(result.snippet || "");
// //     });

// //     const highlightedResults = results.map((result) => {
// //       const titleVector = calculateTfIdfVector(result.title);
// //       const snippetVector = calculateTfIdfVector(result.snippet || "");
// //       const textVector = calculateTfIdfVector(normalizedText);

// //       const titleSimilarity = getCosineSimilarity(textVector, titleVector) * 100;
// //       const snippetSimilarity = getCosineSimilarity(textVector, snippetVector) * 100;

// //       return {
// //         ...result,
// //         highlightedTitle: result.title.replace(
// //           new RegExp(`(${escapeRegExp(normalizedText)})`, "gi"),
// //           '<span style="background-color: yellow;">$1</span>'
// //         ),
// //         highlightedSnippet: result.snippet
// //           ? result.snippet.replace(
// //             new RegExp(`(${escapeRegExp(normalizedText)})`, "gi"),
// //             '<span style="background-color: yellow;">$1</span>'
// //           )
// //           : null,
// //         titleSimilarity,
// //         snippetSimilarity,
// //       };
// //     });

// //     const highestSnippetSimilarity = Math.max(
// //       ...highlightedResults.map((res) => res.snippetSimilarity || 0)
// //     );

// //     res.send({
// //       plagiarismPercentage: highestSnippetSimilarity.toFixed(2),
// //       plagiarizedText: normalizedText,
// //       results: highlightedResults,
// //     });
// //   } catch (error) {
// //     console.error("Error checking plagiarism:", error.message);
// //     res.status(500).send({ error: "An error occurred." });
// //   }
// // });

// // // New route for checking plagiarism using Python SVM
// // app.post("/check-plagiarism-svm", upload.single("file"), async (req, res) => {
// //   const { text } = req.body;
// //   const file = req.file;

// //   let contentToCheck = text || "";

// //   try {
// //     if (file) {
// //       contentToCheck = await extractTextFromFile(file);
// //     }

// //     if (!contentToCheck.trim()) {
// //       return res.status(400).send({ error: "No valid content to check for plagiarism!" });
// //     }

// //     // Call the Python API
// //     const response = await axios.post("http://localhost:5001/check-plagiarism", {
// //       text: contentToCheck,
// //     });

// //     // Send response back to the client
// //     res.send(response.data);
// //   } catch (error) {
// //     console.error("Error checking plagiarism via SVM:", error.message);
// //     res.status(500).send({ error: "An error occurred." });
// //   }
// // });

// // app.listen(PORT, () => {
// //   console.log(`Server running on http://localhost:${PORT}`);
// // });

// // const express = require("express");
// // const multer = require("multer");
// // const fs = require("fs");
// // const pdfParse = require("pdf-parse");
// // const mammoth = require("mammoth");
// // const natural = require("natural");
// // const axios = require("axios");
// // const cors = require("cors");
// // const bodyParser = require("body-parser");
// // require("dotenv").config();

// // const app = express();
// // const PORT = 5000;

// // app.use(cors({ origin: "*" }));
// // app.use(bodyParser.json());

// // const upload = multer({ dest: "uploads/" });

// // const tfidf = new natural.TfIdf();

// // const escapeRegExp = (string) =>
// //   string.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// // const extractTextFromFile = async (file) => {
// //   const filePath = file.path;
// //   try {
// //     if (file.mimetype === "application/pdf") {
// //       const dataBuffer = fs.readFileSync(filePath);
// //       const data = await pdfParse(dataBuffer);
// //       console.log("Extracted PDF Text:", data.text);
// //       return data.text;
// //     } else if (
// //       file.mimetype === "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
// //     ) {
// //       const data = await mammoth.extractRawText({ path: filePath });
// //       return data.value;
// //     } else if (file.mimetype === "text/plain") {
// //       return fs.readFileSync(filePath, "utf-8");
// //     }
// //     throw new Error("Unsupported file type");
// //   } finally {
// //     fs.unlink(filePath, (err) => {
// //       if (err) console.error("Error deleting file:", err.message);
// //     });
// //   }
// // };

// // const getCosineSimilarity = (vector1, vector2) => {
// //   const maxLength = Math.max(vector1.length, vector2.length);
// //   const extendedVector1 = Array.from({ length: maxLength }, (_, i) => vector1[i] || 0);
// //   const extendedVector2 = Array.from({ length: maxLength }, (_, i) => vector2[i] || 0);

// //   const dotProduct = extendedVector1.reduce((sum, val, i) => sum + val * extendedVector2[i], 0);
// //   const magnitude1 = Math.sqrt(extendedVector1.reduce((sum, val) => sum + val ** 2, 0));
// //   const magnitude2 = Math.sqrt(extendedVector2.reduce((sum, val) => sum + val ** 2, 0));

// //   return dotProduct / (magnitude1 * magnitude2 || 1);
// // };

// // const calculateTfIdfVector = (text) => {
// //   const vector = Array(tfidf.documents.length).fill(0);
// //   tfidf.tfidfs(text, (i, measure) => {
// //     vector[i] = measure;
// //   });
// //   return vector;
// // };

// // app.post("/check-plagiarism", upload.single("file"), async (req, res) => {
// //   const { text } = req.body;
// //   const file = req.file;
// //   let contentToCheck = text || "";

// //   try {
// //     if (file) {
// //       contentToCheck = await extractTextFromFile(file);
// //     }

// //     if (!contentToCheck.trim()) {
// //       return res.status(400).send({ error: "No valid content to check for plagiarism!" });
// //     }

// //     const normalizedText = contentToCheck.replace(/\s+/g, " ").trim();

// //     const options = {
// //       method: "GET",
// //       url: "https://google-search72.p.rapidapi.com/search",
// //       params: { q: normalizedText, lr: "en-US", num: "10" },
// //       headers: {
// //         "x-rapidapi-key": process.env.RAPIDAPI_KEY,
// //         "x-rapidapi-host": "google-search72.p.rapidapi.com",
// //       },
// //     };

// //     const response = await axios.request(options);
// //     const results = response.data.items || [];

// //     tfidf.addDocument(normalizedText);
// //     results.forEach((result) => {
// //       tfidf.addDocument(result.title);
// //       tfidf.addDocument(result.snippet || "");
// //     });

// //     const highlightedResults = results.map((result) => {
// //       const titleVector = calculateTfIdfVector(result.title);
// //       const snippetVector = calculateTfIdfVector(result.snippet || "");
// //       const textVector = calculateTfIdfVector(normalizedText);

// //       const titleSimilarity = getCosineSimilarity(textVector, titleVector) * 100;
// //       const snippetSimilarity = getCosineSimilarity(textVector, snippetVector) * 100;

// //       return {
// //         ...result,
// //         highlightedTitle: result.title.replace(
// //           new RegExp(`(${escapeRegExp(normalizedText)})`, "gi"),
// //           '<span style="background-color: yellow;">$1</span>'
// //         ),
// //         highlightedSnippet: result.snippet
// //           ? result.snippet.replace(
// //               new RegExp(`(${escapeRegExp(normalizedText)})`, "gi"),
// //               '<span style="background-color: yellow;">$1</span>'
// //             )
// //           : null,
// //         titleSimilarity,
// //         snippetSimilarity,
// //       };
// //     });

// //     const highestSnippetSimilarity = Math.max(
// //       ...highlightedResults.map((res) => res.snippetSimilarity || 0)
// //     );

// //     res.send({
// //       plagiarismPercentage: highestSnippetSimilarity.toFixed(2),
// //       plagiarizedText: normalizedText,
// //       results: highlightedResults,
// //     });
// //   } catch (error) {
// //     console.error("Error checking plagiarism:", error.message);
// //     res.status(500).send({ error: "An error occurred." });
// //   }
// // });

// // app.listen(PORT, () => {
// //   console.log(`Server running on http://localhost:${PORT}`);
// // });

// // const express = require("express");
// // const multer = require("multer");
// // const fs = require("fs");
// // const pdfParse = require("pdf-parse");
// // const mammoth = require("mammoth");
// // const natural = require("natural");
// // const axios = require("axios");
// // const cors = require("cors");
// // const bodyParser = require("body-parser");
// // require("dotenv").config();
// // const Tesseract = require("tesseract.js");

// // const app = express();
// // const PORT = 5000;

// // app.use(cors({ origin: "*" }));
// // app.use(bodyParser.json());

// // const upload = multer({ dest: "uploads/" });

// // const tfidf = new natural.TfIdf();

// // const escapeRegExp = (string) =>
// //   string.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// // const extractTextFromFile = async (file) => {
// //   const filePath = file.path;
// //   try {
// //     if (file.mimetype === "application/pdf") {
// //       const dataBuffer = fs.readFileSync(filePath);
// //       const data = await pdfParse(dataBuffer);
// //       return data.text;
// //     } else if (
// //       file.mimetype === "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
// //     ) {
// //       const data = await mammoth.extractRawText({ path: filePath });
// //       return data.value;
// //     } else if (file.mimetype === "text/plain") {
// //       return fs.readFileSync(filePath, "utf-8");
// //     } else if (
// //       file.mimetype === "image/jpeg" ||
// //       file.mimetype === "image/jpg" ||
// //       file.mimetype === "image/png"
// //     ) {
// //       const {
// //         data: { text },
// //       } = await Tesseract.recognize(filePath, "eng");
// //       return text;
// //     }

// //     throw new Error("Unsupported file type");
// //   } finally {
// //     fs.unlink(filePath, (err) => {
// //       if (err) console.error("Error deleting file:", err.message);
// //     });
// //   }
// // };

// // const getCosineSimilarity = (vector1, vector2) => {
// //   const maxLength = Math.max(vector1.length, vector2.length);
// //   const extendedVector1 = Array.from({ length: maxLength }, (_, i) => vector1[i] || 0);
// //   const extendedVector2 = Array.from({ length: maxLength }, (_, i) => vector2[i] || 0);

// //   const dotProduct = extendedVector1.reduce((sum, val, i) => sum + val * extendedVector2[i], 0);
// //   const magnitude1 = Math.sqrt(extendedVector1.reduce((sum, val) => sum + val ** 2, 0));
// //   const magnitude2 = Math.sqrt(extendedVector2.reduce((sum, val) => sum + val ** 2, 0));

// //   return dotProduct / (magnitude1 * magnitude2 || 1);
// // };

// // const calculateTfIdfVector = (text) => {
// //   const vector = Array(tfidf.documents.length).fill(0);
// //   tfidf.tfidfs(text, (i, measure) => {
// //     vector[i] = measure;
// //   });
// //   return vector;
// // };

// // app.post("/check-plagiarism", upload.single("file"), async (req, res) => {
// //   const { text } = req.body;
// //   const file = req.file;
// //   let contentToCheck = text || "";

// //   try {
// //     if (file) {
// //       contentToCheck = await extractTextFromFile(file);
// //     }

// //     if (!contentToCheck.trim()) {
// //       return res.status(400).send({ error: "No valid content to check for plagiarism!" });
// //     }

// //     const normalizedText = contentToCheck.replace(/\s+/g, " ").trim();

// //     const options = {
// //       method: "GET",
// //       url: "https://google-search72.p.rapidapi.com/search",
// //       params: { q: normalizedText, lr: "en-US", num: "10" },
// //       headers: {
// //         "x-rapidapi-key": process.env.RAPIDAPI_KEY,
// //         "x-rapidapi-host": "google-search72.p.rapidapi.com",
// //       },
// //     };

// //     const response = await axios.request(options);
// //     const results = response.data.items || [];

// //     tfidf.addDocument(normalizedText);
// //     results.forEach((result) => {
// //       tfidf.addDocument(result.title);
// //       tfidf.addDocument(result.snippet || "");
// //     });

// //     const highlightedResults = results.map((result) => {
// //       const titleVector = calculateTfIdfVector(result.title);
// //       const snippetVector = calculateTfIdfVector(result.snippet || "");
// //       const textVector = calculateTfIdfVector(normalizedText);

// //       const titleSimilarity = getCosineSimilarity(textVector, titleVector) * 100;
// //       const snippetSimilarity = getCosineSimilarity(textVector, snippetVector) * 100;

// //       return {
// //         ...result,
// //         highlightedTitle: result.title.replace(
// //           new RegExp(`(${escapeRegExp(normalizedText)})`, "gi"),
// //           '<span style="background-color: yellow;">$1</span>'
// //         ),
// //         highlightedSnippet: result.snippet
// //           ? result.snippet.replace(
// //             new RegExp(`(${escapeRegExp(normalizedText)})`, "gi"),
// //             '<span style="background-color: yellow;">$1</span>'
// //           )
// //           : null,
// //         titleSimilarity,
// //         snippetSimilarity,
// //       };
// //     });

// //     const highestSnippetSimilarity = Math.max(
// //       ...highlightedResults.map((res) => res.snippetSimilarity || 0)
// //     );
// //     // 🔹 Call Python SVM API for classification
// //     // After computing TF-IDF similarities...
// //     try {
// //       const textVector = calculateTfIdfVector(normalizedText);
// //       const snippetVectors = highlightedResults.map(r => calculateTfIdfVector(r.snippet || ""));

// //       // Send all vectors to SVM for semantic comparison
// //       const svmResponse = await axios.post("http://127.0.0.1:5001/compare-semantic", {
// //         textVector,
// //         snippetVectors
// //       });

// //       const semanticResults = svmResponse.data.semanticResults;

// //       // Merge semantic similarity into each result
// //       const mergedResults = highlightedResults.map((r, i) => ({
// //         ...r,
// //         semanticSimilarity: semanticResults[i].semanticSimilarity,
// //         svmConfidence: semanticResults[i].confidence
// //       }));

// //       // Sort by semantic similarity (descending)
// //       const sortedResults = mergedResults.sort((a, b) => b.semanticSimilarity - a.semanticSimilarity);

// //       const topSemantic = sortedResults[0].semanticSimilarity;

// //       res.send({
// //         plagiarismPercentage: topSemantic.toFixed(2),
// //         highestSnippetSimilarity: highestSnippetSimilarity.toFixed(2),
// //         svmConfidence: sortedResults[0].svmConfidence,
// //         isPlagiarized: sortedResults[0].semanticSimilarity > 60, // Example threshold
// //         results: sortedResults,
// //       });

// //     } catch (err) {
// //       console.error("SVM API failed:", err.message);
// //       res.send({
// //         plagiarismPercentage: topSemantic.toFixed(2),
// //         highestSnippetSimilarity: highestSnippetSimilarity.toFixed(2),
// //         svmConfidence: null,
// //         isPlagiarized: null,
// //         results: sortedResults,
// //       });
// //     }
// //   } catch (error) {
// //     console.error("Error checking plagiarism:", error.message);
// //     res.status(500).send({ error: "An error occurred." });
// //   }
// // });

// // app.listen(PORT, () => {
// //   console.log(`Server running on http://localhost:${PORT}`);
// // });


// const express = require("express");
// const multer = require("multer");
// const fs = require("fs");
// const pdfParse = require("pdf-parse");
// const mammoth = require("mammoth");
// const natural = require("natural");
// const axios = require("axios");
// const cors = require("cors");
// const bodyParser = require("body-parser");
// const Tesseract = require("tesseract.js");
// require("dotenv").config();

// const app = express();
// const PORT = 5000;

// app.use(cors({ origin: "*" }));
// app.use(bodyParser.json());

// const upload = multer({ dest: "uploads/" });
// const tfidf = new natural.TfIdf();

// /* =========================
//    Utility Functions
// ========================= */

// const escapeRegExp = (string) =>
//   string.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// const extractTextFromFile = async (file) => {
//   const filePath = file.path;
//   try {
//     if (file.mimetype === "application/pdf") {
//       const buffer = fs.readFileSync(filePath);
//       const data = await pdfParse(buffer);
//       return data.text;
//     }

//     if (
//       file.mimetype ===
//       "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
//     ) {
//       const data = await mammoth.extractRawText({ path: filePath });
//       return data.value;
//     }

//     if (file.mimetype === "text/plain") {
//       return fs.readFileSync(filePath, "utf-8");
//     }

//     if (
//       file.mimetype === "image/jpeg" ||
//       file.mimetype === "image/jpg" ||
//       file.mimetype === "image/png"
//     ) {
//       const {
//         data: { text },
//       } = await Tesseract.recognize(filePath, "eng");
//       return text;
//     }

//     throw new Error("Unsupported file type");
//   } finally {
//     fs.unlink(filePath, () => {});
//   }
// };

// const calculateTfIdfVector = (text) => {
//   const vector = [];
//   tfidf.tfidfs(text, (i, measure) => {
//     vector.push(measure);
//   });
//   return vector;
// };

// const cosineSimilarity = (v1, v2) => {
//   const length = Math.max(v1.length, v2.length);
//   let dot = 0,
//     mag1 = 0,
//     mag2 = 0;

//   for (let i = 0; i < length; i++) {
//     const a = v1[i] || 0;
//     const b = v2[i] || 0;
//     dot += a * b;
//     mag1 += a * a;
//     mag2 += b * b;
//   }

//   return dot / (Math.sqrt(mag1) * Math.sqrt(mag2) || 1);
// };

// /* =========================
//    API ROUTE
// ========================= */

// app.post("/check-plagiarism", upload.single("file"), async (req, res) => {
//   try {
//     let contentToCheck = req.body.text || "";

//     if (req.file) {
//       contentToCheck = await extractTextFromFile(req.file);
//     }

//     if (!contentToCheck.trim()) {
//       return res
//         .status(400)
//         .json({ error: "No valid content to check." });
//     }

//     const normalizedText = contentToCheck.replace(/\s+/g, " ").trim();

//     /* -------- Google Search -------- */
//     const googleResponse = await axios.get(
//       "https://google-search72.p.rapidapi.com/search",
//       {
//         params: { q: normalizedText, lr: "en-US", num: "10" },
//         headers: {
//           "x-rapidapi-key": process.env.RAPIDAPI_KEY,
//           "x-rapidapi-host": "google-search72.p.rapidapi.com",
//         },
//       }
//     );

//     const results = googleResponse.data.items || [];

//     /* -------- TF-IDF Setup -------- */
//     tfidf.documents = []; // RESET TF-IDF STATE
//     tfidf.addDocument(normalizedText);

//     results.forEach((r) => {
//       tfidf.addDocument(r.title || "");
//       tfidf.addDocument(r.snippet || "");
//     });

//     const textVector = calculateTfIdfVector(normalizedText);

//     /* -------- Similarity Computation -------- */
//     const analyzedResults = results.map((result) => {
//       const snippetVector = calculateTfIdfVector(result.snippet || "");
//       const similarity =
//         cosineSimilarity(textVector, snippetVector) * 100;

//       return {
//         ...result,
//         highlightedTitle: result.title?.replace(
//           new RegExp(escapeRegExp(normalizedText), "gi"),
//           '<span style="background-color: yellow;">$&</span>'
//         ),
//         highlightedSnippet: result.snippet?.replace(
//           new RegExp(escapeRegExp(normalizedText), "gi"),
//           '<span style="background-color: yellow;">$&</span>'
//         ),
//         snippetSimilarity: similarity,
//       };
//     });

//     /* -------- Final Score -------- */
//     const plagiarismPercentage = Math.max(
//       ...analyzedResults.map((r) => r.snippetSimilarity || 0)
//     );

//     res.json({
//       plagiarismPercentage: plagiarismPercentage.toFixed(2),
//       isPlagiarized: plagiarismPercentage > 60,
//       results: analyzedResults.sort(
//         (a, b) => b.snippetSimilarity - a.snippetSimilarity
//       ),
//     });
//   } catch (err) {
//     console.error("Plagiarism check failed:", err.message);
//     res.status(500).json({ error: "Internal server error." });
//   }
// });

// /* =========================
//    START SERVER
// ========================= */

// app.listen(PORT, () => {
//   console.log(`✅ Server running on http://localhost:${PORT}`);
// });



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
    const svmRes = await axios.post('http://127.0.0.1:5001/classify-text', {
      vector: textVec
    });
    const { decision, confidence, marginDistance } = svmRes.data;

    // ----- 5. Conditionally save record to MongoDB
    if (highest.snippetSimilarity >= 50) {
      await db.collection('plagiarism_records').insertOne({
        text: normalized,
        similarity: highest.snippetSimilarity,
        svmDecision: decision,
        confidence,
        marginDistance,
        createdAt: new Date()
      });
      console.log("📥 Record inserted into database (similarity ≥ 50%)");
    } else {
      console.log(`⛔ Record NOT inserted (similarity ${highest.snippetSimilarity.toFixed(2)}% < 50%)`);
    }

    // ----- 5.1 SOP 3: Trigger SVM retraining with new data
    try {
      const label =
        decision === "Plagiarized" || semanticFlag ? 1 : 0;

      await axios.post("http://127.0.0.1:5001/update-model", {
        X: [textVec],   // TF-IDF feature vector
        y: [label]     // supervised label
      });

      console.log("🔄 SVM model updated with new sample");
    } catch (err) {
      console.error("⚠️ Failed to update SVM model:", err.message);
    }

    // ----- 6. Compare against DB for future semantic detection
    const pastRecords = await db.collection('plagiarism_records').find({}).toArray();
    let semanticFlag = false;
    pastRecords.forEach(r => {
      const simVec = calculateTfIdfVector(r.text);
      const simScore = cosineSimilarity(textVec, simVec) * 100;
      if (simScore > 60) semanticFlag = true;
    });

    // ----- 6.1 SOP 3: Trigger SVM retraining
    try {
      const label =
        decision === "Plagiarized" || semanticFlag ? 1 : 0;

      await axios.post("http://127.0.0.1:5001/update-model", {
        X: [textVec],
        y: [label]
      });

      console.log("🔄 SVM model updated with new sample");
    } catch (err) {
      console.error("⚠️ Failed to update SVM model:", err.message);
    }

    res.json({
      plagiarismPercentage: highest.snippetSimilarity.toFixed(2),
      svmDecision: decision,
      confidence,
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
