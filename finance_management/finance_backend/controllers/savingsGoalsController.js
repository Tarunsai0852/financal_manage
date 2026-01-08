import { db } from "../config/firebase.js";

// 🚀 Get all savings goals for a user
export const getSavingsGoals = async (req, res) => {
  try {
    const userId = req.user.uid;
    const savingsGoalsRef = db.collection("savingsGoals").where("userId", "==", userId);
    const savingsGoalsSnapshot = await savingsGoalsRef.get();

    if (savingsGoalsSnapshot.empty) {
      return res.json([]);
    }

    const savingsGoals = savingsGoalsSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));

    res.json(savingsGoals);
  } catch (err) {
    console.error("Error fetching savings goals:", err);
    res.status(500).send("Server Error");
  }
};

// 🚀 Create a new savings goal
export const createSavingsGoal = async (req, res) => {
  try {
    const { goalName, amount, deadline, transactionType } = req.body;
    const userId = req.user.uid;

    if (!goalName || !amount || !deadline || !transactionType) {
      return res.status(400).json({ msg: "Missing required fields" });
    }

    const newSavingsGoalRef = db.collection("savingsGoals").doc();
    const newSavingsGoal = {
      userId,
      title: goalName, // Mapped from frontend
      targetAmount: Number(amount),
      currentAmount: 0,
      targetDate: deadline,
      category: transactionType, // Storing as category
      isCompleted: false,
      linkedTransactions: [],
      createdAt: new Date().toISOString(),
    };

    await newSavingsGoalRef.set(newSavingsGoal);
    res.json({ id: newSavingsGoalRef.id, ...newSavingsGoal });
  } catch (err) {
    console.error("Error creating savings goal:", err);
    res.status(500).send("Server Error");
  }
};

// 🚀 Update a savings goal
export const updateSavingsGoal = async (req, res) => {
  try {
    const userId = req.user.uid;
    const savingsGoalRef = db.collection("savingsGoals").doc(req.params.id);
    const savingsGoalDoc = await savingsGoalRef.get();

    if (!savingsGoalDoc.exists) return res.status(404).json({ msg: "Savings goal not found" });

    const savingsGoal = savingsGoalDoc.data();
    if (savingsGoal.userId !== userId) return res.status(403).json({ msg: "Unauthorized" });

    await savingsGoalRef.update(req.body);
    res.json({ id: savingsGoalRef.id, ...req.body });
  } catch (err) {
    console.error("Error updating savings goal:", err);
    res.status(500).send("Server Error");
  }
};

// 🚀 Delete a savings goal
export const deleteSavingsGoal = async (req, res) => {
  try {
    const userId = req.user.uid;
    const savingsGoalRef = db.collection("savingsGoals").doc(req.params.id);
    const savingsGoalDoc = await savingsGoalRef.get();

    if (!savingsGoalDoc.exists) return res.status(404).json({ msg: "Savings goal not found" });

    const savingsGoal = savingsGoalDoc.data();
    if (savingsGoal.userId !== userId) return res.status(403).json({ msg: "Unauthorized" });

    await savingsGoalRef.delete();
    res.json({ msg: "Savings goal removed" });
  } catch (err) {
    console.error("Error deleting savings goal:", err);
    res.status(500).send("Server Error");
  }
};

// 🚀 Add contribution to a savings goal
export const contributeToSavingsGoal = async (req, res) => {
  try {
    console.log("hello")
    const { amount, transactionId } = req.body;
    const userId = req.user.uid;
    const savingsGoalRef = db.collection("savingsGoals").doc(req.params.id);
    const savingsGoalDoc = await savingsGoalRef.get();

    if (!savingsGoalDoc.exists) return res.status(404).json({ msg: "Savings goal not found" });

    const savingsGoal = savingsGoalDoc.data();
    if (savingsGoal.userId !== userId) return res.status(403).json({ msg: "Unauthorized" });

    let newAmount = savingsGoal.currentAmount + Number(amount);
    let isCompleted = newAmount >= savingsGoal.targetAmount;

    let linkedTransactions = savingsGoal.linkedTransactions || [];
    if (transactionId && !linkedTransactions.includes(transactionId)) {
      linkedTransactions.push(transactionId);
    }

    await savingsGoalRef.update({
      currentAmount: newAmount,
      isCompleted,
      linkedTransactions,
    });

    res.json({ id: savingsGoalRef.id, currentAmount: newAmount, isCompleted, linkedTransactions });
  } catch (err) {
    console.error("Error contributing to savings goal:", err);
    res.status(500).send("Server Error");
  }
};
