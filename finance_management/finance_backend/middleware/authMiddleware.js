import admin from "firebase-admin";

const authMiddleware = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
      console.log("❌ No token received in backend");
      return res.status(401).json({ error: "Unauthorized - No token provided" });
    }

   

    // Verify Firebase token
    const decodedToken = await admin.auth().verifyIdToken(token);
    
    if (!decodedToken) {
      console.log("❌ Invalid Token");
      return res.status(401).json({ error: "Unauthorized - Invalid token" });
    }

   

    req.user = decodedToken; // Assign decoded user
    console.log(`✅ Fetching transactions for user: ${req.user.uid}`);

    next();
  } catch (error) {
    console.error("Firebase Auth Error:", error);
    res.status(401).json({ error: "Unauthorized - Invalid token" });
  }
};

export default authMiddleware;
