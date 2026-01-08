import admin from "firebase-admin";
import { readFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

// Get __dirname in ES Modules
const __dirname = dirname(fileURLToPath(import.meta.url));

// Load service account key
const serviceAccount = JSON.parse(readFileSync(join(__dirname, "serviceAccountKey.json"), "utf8"));

// Initialize Firebase Admin SDK
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  databaseURL: "https://finance-management-d8077.firebaseio.com" // If using Realtime Database
});

const db = admin.firestore(); // Firestore instance

export { admin, db };
