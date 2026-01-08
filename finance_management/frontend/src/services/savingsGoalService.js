import axios from "axios";
import { getAuth } from "firebase/auth";

const BASE_URL = "http://localhost:5000/api/savings-goals";

const getFirebaseToken = async () => {
  const auth = getAuth();
  const user = auth.currentUser;
  if (!user) throw new Error("User not authenticated");

  return await user.getIdToken(true);
};

// Fetch all savings goals
export const getSavingsGoals = async () => {
  try {
    const token = await getFirebaseToken();
    const response = await axios.get(BASE_URL, {
      headers: { Authorization: `Bearer ${token}` },
    });

    // Ensure all necessary fields are present and parsed correctly
    return response.data.map(goal => ({
      ...goal,
      amount: Number(goal.targetAmount || 0),
      amountSaved: Number(goal.currentAmount || 0),
      progress: goal.targetAmount
        ? Math.round((goal.currentAmount / goal.targetAmount) * 100)
        : 0
    }));
  } catch (error) {
    console.error("Error fetching savings goals:", error);
    throw error;
  }
};

// Create a new savings goal
export const createSavingsGoal = async (goalData) => {
  try {
    const token = await getFirebaseToken();
    const response = await axios.post(`${BASE_URL}/add`, goalData, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    return {
      ...response.data,
      amount: Number(response.data.targetAmount || 0),
      amountSaved: Number(response.data.currentAmount || 0),
      progress: response.data.targetAmount
        ? Math.round((response.data.currentAmount / response.data.targetAmount) * 100)
        : 0
    };
  } catch (error) {
    console.error("Error creating savings goal:", error);
    throw error;
  }
};

// Update a savings goal
export const updateSavingsGoal = async (id, goalData) => {
  try {
    const token = await getFirebaseToken();
    const response = await axios.put(`${BASE_URL}/${id}`, goalData, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    return response.data;
  } catch (error) {
    console.error("Error updating savings goal:", error);
    throw error;
  }
};

// Delete a savings goal
export const deleteSavingsGoal = async (id) => {
  try {
    const token = await getFirebaseToken();
    const response = await axios.delete(`${BASE_URL}/${id}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  } catch (error) {
    console.error("Error deleting savings goal:", error);
    throw error;
  }
};

// Contribute to a savings goal
export const contributeToSavingsGoal = async (id, amount, transactionId) => {
  try {
    const token = await getFirebaseToken();
    const response = await axios.post(`${BASE_URL}/${id}/contribute`,
      { amount, transactionId },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );

    return {
      ...response.data,
      amount: Number(response.data.targetAmount || 0),
      amountSaved: Number(response.data.currentAmount || 0),
      progress: response.data.targetAmount
        ? Math.round((response.data.currentAmount / response.data.targetAmount) * 100)
        : 0
    };
  } catch (error) {
    console.error("Error contributing to savings goal:", error.response?.data || error.message);
    throw error;
  }
};