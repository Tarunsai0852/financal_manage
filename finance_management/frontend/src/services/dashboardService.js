"use strict";

import axios from "axios";
import { getAuth } from "firebase/auth";

const BASE_URL = "http://localhost:5000/api/dashboard";

const getFirebaseToken = async function() {
  const auth = getAuth();
  const user = auth.currentUser;
  if (!user) throw new Error("User not authenticated");

  const token = await user.getIdToken(true);
  return token;
};



const fetchSummary = async function(params) {
  params = params || {};
  try {
    const token = await getFirebaseToken();
    console.log("Fetching Summary with Params:", params);

    const response = await axios.get(`${BASE_URL}/summary`, {
      headers: { Authorization: `Bearer ${token}` },
      params: {
        startDate: params.startDate ||
          new Date(new Date().getFullYear(), new Date().getMonth(), 1)
            .toISOString()
            .split("T")[0],
        endDate: params.endDate || new Date().toISOString().split("T")[0],
      },
    });

    console.log("Summary Response:", response.data);

    // Validate and provide default values
    return {
      totalBalance: response.data.totalBalance || 0,
      monthlyIncome: response.data.monthlyIncome || 0,
      monthlyExpenses: response.data.monthlyExpenses || 0,
      savingsRate: response.data.savingsRate || 0
    };
  } catch (error) {
    console.error("FULL Summary Fetch Error:", error);

    // Detailed error logging
    if (error.response) {
      console.error("Response Error:", error.response.data);
      console.error("Response Status:", error.response.status);
    }

    // Return default values on error
    return {
      totalBalance: 0,
      monthlyIncome: 0,
      monthlyExpenses: 0,
      savingsRate: 0
    };
  }
};

const fetchMonthlyData = async function(params) {
  params = params || {};
  try {
    const token = await getFirebaseToken();
    const response = await axios.get(`${BASE_URL}/monthly-data`, {
      headers: { Authorization: `Bearer ${token}` },
      params: {
        startDate: params.startDate ||
          new Date(new Date().getFullYear(), new Date().getMonth() - 5, 1)
            .toISOString()
            .split("T")[0],
        endDate: params.endDate || new Date().toISOString().split("T")[0],
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching monthly data:", error);
    throw error;
  }
};

const fetchCategoryBreakdown = async function(params) {
  params = params || {};
  try {
    const token = await getFirebaseToken();
    const response = await axios.get(`${BASE_URL}/category-breakdown`, {
      headers: { Authorization: `Bearer ${token}` },
      params: {
        startDate: params.startDate ||
          new Date(new Date().getFullYear(), new Date().getMonth(), 1)
            .toISOString()
            .split("T")[0],
        endDate: params.endDate || new Date().toISOString().split("T")[0],
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching category breakdown:", error);
    throw error;
  }
};

const addTransaction = async function(transaction) {
  try {
    const token = await getFirebaseToken();
    const response = await axios.post(`${BASE_URL}/transactions`, transaction, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  } catch (error) {
    console.error("Error adding transaction:", error);
    throw error;
  }
};

export {
  fetchSummary,
  fetchMonthlyData,
  fetchCategoryBreakdown,
  addTransaction
};