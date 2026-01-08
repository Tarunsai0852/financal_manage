// File: utils/budgetAlerts.js
import { db } from "../config/firebase.js";
import sendEmail from "./emailService.js";

export const checkBudgetAlerts = async (userId) => {
  try {
    console.log(`Checking budget alerts for user: ${userId}`);
    
    // Get user email directly from users collection
    const userDoc = await db.collection("users").doc(userId).get();
    
    if (!userDoc.exists) {
      console.log("User not found, skipping budget alert");
      return;
    }
    
    const userEmail = userDoc.data().email;
    
    if (!userEmail) {
      console.log("No email found for user, skipping budget alert");
      return;
    }
    
    console.log(`Found user email: ${userEmail}`);
    
    // Get user budgets
    const budgetsSnapshot = await db.collection("budgets").where("userId", "==", userId).get();
    
    if (budgetsSnapshot.empty) {
      console.log("No budgets found for user");
      return;
    }
    
    console.log(`Found ${budgetsSnapshot.docs.length} budgets to check`);
    
    // Current month and year for filtering transactions
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    const currentMonthName = now.toLocaleString('default', { month: 'long' });
    
    console.log(`Checking budgets for ${currentMonthName} ${currentYear}`);
    
    for (const budgetDoc of budgetsSnapshot.docs) {
      const budget = { id: budgetDoc.id, ...budgetDoc.data() };
      console.log(`Checking budget: ${budget.category}, limit: $${budget.limit}`);
      
      // Get transactions for this budget category
      const transactionsSnapshot = await db.collection("transactions")
        .where("userId", "==", userId)
        .where("category", "==", budget.category)
        .get();
      
      console.log(`Found ${transactionsSnapshot.docs.length} total transactions for ${budget.category}`);
      
      // Filter transactions for the current month
      const currentMonthTransactions = transactionsSnapshot.docs.filter(txnDoc => {
        const txnData = txnDoc.data();
        if (!txnData.date || typeof txnData.date.toDate !== 'function') {
          console.log(`Transaction ${txnDoc.id} has invalid date format`, txnData.date);
          return false;
        }
        
        const txnDate = txnData.date.toDate();
        return txnDate.getMonth() === currentMonth && txnDate.getFullYear() === currentYear;
      });
      
      console.log(`Found ${currentMonthTransactions.length} transactions for ${currentMonthName}`);
      
      const totalSpent = currentMonthTransactions.reduce(
        (sum, txn) => {
          const amount = txn.data().amount;
          if (typeof amount !== 'number') {
            console.log(`Transaction ${txn.id} has invalid amount: ${amount}`);
            return sum;
          }
          return sum + Math.abs(amount);
        },
        0
      );
      
      console.log(`Total spent on ${budget.category}: $${totalSpent.toFixed(2)}`);
      
      const percentageUsed = Math.abs((totalSpent / budget.limit) * 100);
      console.log(`Budget usage: ${percentageUsed.toFixed(1)}%`);
      
      // Format currency values
      const formatCurrency = (value) => `$${value.toFixed(2)}`;
      
      // Check if budget threshold is reached (90% or more)
      if (percentageUsed >= 90 && percentageUsed < 100) {
        console.log(`🚨 Budget threshold reached (${percentageUsed.toFixed(1)}%) for ${budget.category}`);
        // Send email alert for 90% threshold
        try {
          await sendEmail({
            email: userEmail,
            subject: `Budget Alert: ${budget.category} at ${percentageUsed.toFixed(1)}%`,
            message: `
Hello,

This is an automated alert from your Budget Tracker app.

You have used ${percentageUsed.toFixed(1)}% of your ${budget.category} budget for ${currentMonthName}.

Budget details:
- Category: ${budget.category}
- Budget limit: ${formatCurrency(budget.limit)}
- Current spending: ${formatCurrency(totalSpent)}
- Remaining: ${formatCurrency(budget.limit - totalSpent)}

Please review your spending in this category to avoid exceeding your budget.

Thank you,
Your Budget Tracker App
            `
          });
          console.log(`✅ Budget alert email sent successfully for ${budget.category}`);
        } catch (emailError) {
          console.error(`❌ Failed to send budget alert email:`, emailError);
        }
      }
      
      // If budget is exceeded
      else if (percentageUsed >= 100) {
        console.log(`🚨 Budget exceeded (${percentageUsed.toFixed(1)}%) for ${budget.category}`);
        // Send email alert for exceeding budget
        try {
          await sendEmail({
            email: userEmail,
            subject: `Budget Exceeded: ${budget.category}`,
            message: `
Hello,

This is an automated alert from your Budget Tracker app.

You have EXCEEDED your ${budget.category} budget for ${currentMonthName} by ${(percentageUsed - 100).toFixed(1)}%.

Budget details:
- Category: ${budget.category}
- Budget limit: ${formatCurrency(budget.limit)}
- Current spending: ${formatCurrency(totalSpent)}
- Overspent by: ${formatCurrency(totalSpent - budget.limit)}

Please review your spending in this category.

Thank you,
Your Budget Tracker App
            `
          });
          console.log(`✅ Budget exceeded email sent successfully for ${budget.category}`);
        } catch (emailError) {
          console.error(`❌ Failed to send budget exceeded email:`, emailError);
        }
      } else {
        console.log(`✓ Budget for ${budget.category} is within limits (${percentageUsed.toFixed(1)}%)`);
      }
    }
    
    console.log(`Budget alerts check completed for user ${userId}`);
  } catch (error) {
    console.error("❌ Error checking budget alerts:", error);
  }
};