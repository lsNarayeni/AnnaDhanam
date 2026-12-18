
import Razorpay from "razorpay";
import dotenv from "dotenv";

dotenv.config({ path: "../.env" });
const paymentMode = (process.env.PAYMENT_MODE || "test").toLowerCase();

if (!["test", "live"].includes(paymentMode)) {
  throw new Error("Invalid PAYMENT_MODE. Use 'test' or 'live'.");
}

const credentials =
  paymentMode === "live"
    ? {
        key_id: process.env.RAZORPAY_LIVE_KEY_ID,
        key_secret: process.env.RAZORPAY_LIVE_KEY_SECRET,
      }
    : {
        key_id: process.env.RAZORPAY_TEST_KEY_ID,
        key_secret: process.env.RAZORPAY_TEST_KEY_SECRET,
      };

if (!credentials.key_id || !credentials.key_secret) {
  throw new Error(
    `Missing Razorpay ${paymentMode.toUpperCase()} credentials.`
  );
}

export const razorpay = new Razorpay(credentials);

export const paymentConfig = {
  mode: paymentMode,
  keyId: credentials.key_id,
};
