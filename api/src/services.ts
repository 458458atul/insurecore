// Mock Payment Gateway
export const processPayment = async (amount: number, policyId: string) => {
  console.log(`[MOCK PAYMENT] Processing payment of ₹${amount} for policy ${policyId}`);
  await new Promise(resolve => setTimeout(resolve, 500));
  return { success: true, transactionId: 'TXN-' + Date.now() };
};

// Mock Email/SMS Service
export const sendNotification = async (type: 'email' | 'sms', to: string, message: string) => {
  console.log(`[MOCK ${type.toUpperCase()}] To: ${to} | Message: ${message}`);
  await new Promise(resolve => setTimeout(resolve, 200));
  return { success: true, messageId: 'MSG-' + Date.now() };
};