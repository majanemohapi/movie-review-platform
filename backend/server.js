const express = require('express');
const cors = require('cors');
const admin = require('firebase-admin');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Initialize Firebase Admin SDK
const serviceAccountPath = path.join(__dirname, 'serviceAccount.json');
try {
  const serviceAccount = require(serviceAccountPath);
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    databaseURL: "https://firestore-database-9a55d.firebaseio.com"  // REQUIRED!
  });
  console.log("Firebase Admin initialized");
} catch (err) {
  console.warn("No serviceAccount.json found. Firestore calls will fail until you add your Firebase service account JSON");
  console.error(err);
}

let db;
try { 
  db = admin.firestore(); 
} catch(e){ 
  db = null; 
  console.error("Failed to initialize Firestore:", e);
}

app.get('/', (req, res) => res.send({ status: 'backend running' }));

// ==========================
// CRUD Endpoints
// ==========================

// CREATE review
app.post('/api/reviews', async (req, res) => {
  try {
    if (!db) throw new Error('Firestore not initialized');
    const data = req.body;
    data.createdAt = admin.firestore.FieldValue.serverTimestamp();
    const docRef = await db.collection('reviews').add(data);
    res.status(201).send({ id: docRef.id });
  } catch (err) {
    console.error("POST /api/reviews error:", err);
    res.status(500).send({ error: err.message });
  }
});

// READ all reviews
app.get('/api/reviews', async (req, res) => {
  try {
    if (!db) throw new Error('Firestore not initialized');
    const snapshot = await db.collection('reviews').orderBy('createdAt','desc').get();
    const reviews = [];
    snapshot.forEach(doc => reviews.push({ id: doc.id, ...doc.data() }));
    res.send(reviews);
  } catch (err) {
    console.error("GET /api/reviews error:", err);
    res.status(500).send({ error: err.message });
  }
});

// READ reviews for a movie
app.get('/api/reviews/movie/:movieId', async (req, res) => {
  try {
    if (!db) throw new Error('Firestore not initialized');
    const snapshot = await db.collection('reviews')
      .where('movieId','==',req.params.movieId)
      .orderBy('createdAt','desc')
      .get();
    const reviews = [];
    snapshot.forEach(doc => reviews.push({ id: doc.id, ...doc.data() }));
    res.send(reviews);
  } catch (err) {
    console.error("GET /api/reviews/movie/:id error:", err);
    res.status(500).send({ error: err.message });
  }
});

// READ reviews by user
app.get('/api/reviews/user/:userId', async (req, res) => {
  try {
    if (!db) throw new Error('Firestore not initialized');
    const snapshot = await db.collection('reviews')
      .where('userId','==',req.params.userId)
      .orderBy('createdAt','desc')
      .get();
    const reviews = [];
    snapshot.forEach(doc => reviews.push({ id: doc.id, ...doc.data() }));
    res.send(reviews);
  } catch (err) {
    console.error("GET /api/reviews/user/:id error:", err);
    res.status(500).send({ error: err.message });
  }
});

// UPDATE review
app.put('/api/reviews/:id', async (req, res) => {
  try {
    if (!db) throw new Error('Firestore not initialized');
    const id = req.params.id;
    const updates = req.body;
    await db.collection('reviews').doc(id).update(updates);
    res.send({ id });
  } catch (err) {
    console.error("PUT /api/reviews/:id error:", err);
    res.status(500).send({ error: err.message });
  }
});

// DELETE review
app.delete('/api/reviews/:id', async (req, res) => {
  try {
    if (!db) throw new Error('Firestore not initialized');
    const id = req.params.id;
    await db.collection('reviews').doc(id).delete();
    res.send({ id });
  } catch (err) {
    console.error("DELETE /api/reviews/:id error:", err);
    res.status(500).send({ error: err.message });
  }
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log('Backend listening on', PORT));