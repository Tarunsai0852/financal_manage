import axios from "axios";
import { getAuth } from "firebase/auth";

const getFirebaseToken = async () => {
  const auth = getAuth();
  const user = auth.currentUser;
  if (!user) throw new Error("User not authenticated");

  const token = await user.getIdToken(true);
  console.log("🔹 Token Sent from Frontend (Transactions):", token); // Log Token
  return token;
};

// Function to get Firebase token

// Add a new transaction
export const addTransaction = async (transactionData) => {
  try {
    const token = await getFirebaseToken();
    if (!token) throw new Error("User not authenticated");

    const response = await axios.post(
      "http://localhost:5000/api/transactions/add",
      transactionData,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error adding transaction:", error);
    throw error;
  }
};

// Fetch transactions with filters
export const fetchTransactions = async (filters = {}) => {
  try {
    const token = await getFirebaseToken();
    if (!token) throw new Error("User not authenticated");

    const response = await axios.get("http://localhost:5000/api/transactions", {
      params: filters,
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching transactions:", error);
    throw error;
  }
};

// Update a transaction
export const updateTransaction = async (id, transactionData) => {
  try {
    const token = await getFirebaseToken();
    if (!token) throw new Error("User not authenticated");

    const response = await axios.put(
      `http://localhost:5000/api/transactions/${id}`,
      transactionData,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error updating transaction:", error);
    throw error;
  }
};

// Delete a transaction
export const deleteTransaction = async (id) => {
  try {
    const token = await getFirebaseToken();
    if (!token) throw new Error("User not authenticated");

    const response = await axios.delete(
      `http://localhost:5000/api/transactions/${id}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error deleting transaction:", error);
    throw error;
  }
};
