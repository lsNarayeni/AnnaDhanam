
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import Razorpay from "razorpay";
import crypto from "crypto";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { Resend } from "resend";
import { razorpay, paymentConfig } from "./paymentConfig.js";
dotenv.config({ path: "../.env" });

const app = express();

app.use(cors());
app.use(express.json());

/**const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});**/

console.log(
  `Payment Gateway Mode: ${paymentConfig.mode.toUpperCase()}`
);

const resend = new Resend(process.env.RESEND_API_KEY);

// Persistent local donation storage
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataFile = path.join(__dirname, "contributions.json");

function readContributions() {
  if (!fs.existsSync(dataFile)) {
    return [];
  }

  try {
    return JSON.parse(fs.readFileSync(dataFile, "utf8"));
  } catch (error) {
    console.error("Could not read contributions:", error);
    throw new Error("Unable to read donation records.");
  }
}

function saveContributions(contributions) {
  fs.writeFileSync(
    dataFile,
    JSON.stringify(contributions, null, 2),
    "utf8"
  );
}



async function sendDonationEmail(contribution) {
  try {
    const { data, error } = await resend.emails.send({
      from: "Makara Jyothi Annadhanam Seva <onboarding@resend.dev>",
      to: [process.env.RESEND_TEST_EMAIL],
      subject: "Thank You for Your Generous Offering | Makara Jyothi Annadhanam Seva",
      html: `
        <div style="font-family: Arial, sans-serif; color: #38251e; max-width: 600px; margin: auto; padding: 30px; background: #fff8eb; border: 1px solid #ead9bd; border-radius: 12px;">

          <div style="text-align: center; padding: 20px;">
            <div style="font-size: 36px;">🪔</div>
            <h1 style="color: #70212f; font-family: Georgia, serif;">
              Makara Jyothi
            </h1>
            <h2 style="color: #70212f; font-family: Georgia, serif;">
              Annadhanam Seva
            </h2>
            <p style="color: #b47a24;">A Sacred Offering of Food</p>
          </div>

          <hr style="border: 0; border-top: 1px solid #ead9bd;" />

          <h2 style="color: #70212f;">
            Thank You for Your Generous Offering!
          </h2>

          <p>Swamiye Saranam Ayyappa!</p>

          <p>Dear ${escapeHtml(contribution.donorName)},</p>

          <p>
            Thank you for your generous contribution towards
            <strong>Makara Jyothi Annadhanam Seva</strong>.
          </p>

          <p>
            Your offering helps us serve food to Adiyavars
            and share the blessings of Annadhanam during
            this sacred occasion.
          </p>

          <p>
            Every contribution, however small, becomes
            a meaningful act of seva.
          </p>

          <h3 style="color: #70212f;">Your Offering Details</h3>

          <p><strong>Contributor:</strong> ${escapeHtml(contribution.donorName)}</p>
          <p><strong>Contribution:</strong> ₹${contribution.amount.toLocaleString("en-IN")}</p>
          <p><strong>Amount in words:</strong> ${escapeHtml(numberToWords(contribution.amount))}</p>
          <p><strong>Date:</strong> ${new Date(contribution.createdAt).toLocaleString("en-IN")}</p>
          <p><strong>Payment Status:</strong> Successful</p>

          <p>
            May Lord Ayyappa bless you and your family
            with good health, peace, happiness and prosperity.
          </p>

          <p>
            With gratitude and devotion,<br/>
            <strong>Makara Jyothi Annadhanam Seva</strong>
          </p>

          <hr style="border: 0; border-top: 1px solid #ead9bd;" />

          <p style="text-align: center; color: #8b7768; font-size: 12px;">
            Feed an Adiyavar. Offer a Prayer. Share the Blessings.
          </p>

          <p style="text-align: center; color: #8b7768; font-size: 12px;">
            Swamiye Saranam Ayyappa!
          </p>

        </div>
      `,
    });

    if (error) {
      console.error("Resend email error:", error);
      return false;
    }

    console.log("Donation acknowledgement email sent:", data.id);
    return true;

  } catch (error) {
    console.error("Email sending failed:", error);
    return false;
  }
}


function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[char]);
}

function numberToWords(num) {
  const ones = [
    "", "One", "Two", "Three", "Four", "Five", "Six", "Seven",
    "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen",
    "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen",
  ];

  const tens = [
    "", "", "Twenty", "Thirty", "Forty", "Fifty",
    "Sixty", "Seventy", "Eighty", "Ninety",
  ];

  function belowThousand(n) {
    let result = "";

    if (n >= 100) {
      result += ones[Math.floor(n / 100)] + " Hundred";
      n %= 100;
      if (n) result += " ";
    }

    if (n >= 20) {
      result += tens[Math.floor(n / 10)];
      n %= 10;
      if (n) result += " " + ones[n];
    } else if (n > 0) {
      result += ones[n];
    }

    return result;
  }

  if (!Number.isInteger(num) || num < 0) return "";
  if (num === 0) return "Zero Only";

  const units = [
    [10000000, "Crore"],
    [100000, "Lakh"],
    [1000, "Thousand"],
    [1, ""],
  ];

  let result = "";
  let remaining = num;

  for (const [value, label] of units) {
    if (remaining >= value) {
      const part = Math.floor(remaining / value);
      result += belowThousand(part);

      if (label) result += " " + label;

      remaining %= value;
      if (remaining) result += " ";
    }
  }

  return result + " Only";
}


// Create Razorpay order
app.post("/create-order", async (req, res) => {
  try {
    const { amount, donorName, email, phone, prayer } = req.body;

    if (!Number.isInteger(amount) || amount < 51) {
      return res.status(400).json({
        error: "Please enter a valid donation amount.",
      });
    }

    if (!donorName || !donorName.trim()) {
      return res.status(400).json({
        error: "Please enter the contributor's name.",
      });
    }

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({
        error: "Please enter a valid email address.",
      });
    }

    const order = await razorpay.orders.create({
      amount: amount * 100,
      currency: "INR",
      receipt: `annadhanam_${Date.now()}`,
      notes: {
        donor_name: donorName.trim(),
        donor_email: email,
        donor_phone: phone || "",
        prayer_intention: prayer || "Not specified",
      },
    });

    res.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: paymentConfig.keyId,
      //keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (error) {
    console.error("Order creation error:", error);
    res.status(500).json({
      error: "Unable to create payment order.",
    });
  }
});


// Create UPI-only Razorpay Payment Link
app.post("/create-payment-link", async (req, res) => {
  try {
    const { amount, donorName, email, phone, prayer } = req.body;

    if (!Number.isInteger(amount) || amount < 51) {
      return res.status(400).json({
        error: "Minimum contribution is ₹51.",
      });
    }

    if (!donorName?.trim()) {
      return res.status(400).json({
        error: "Contributor name is required.",
      });
    }

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({
        error: "Valid email address is required.",
      });
    }

    const paymentLink = await razorpay.paymentLink.create({
      upi_link: true,
      amount: amount * 100,
      currency: "INR",
      accept_partial: false,
      description: "Annadhana Sevai Contribution",
      reference_id: `ANNASEVA_${Date.now()}`,
      customer: {
        name: donorName.trim(),
        email,
        contact: phone ? `+91${phone}` : undefined,
      },
      notify: {
        sms: false,
        email: false,
      },
      reminder_enable: false,
      notes: {
        donor_name: donorName.trim(),
        donor_email: email,
        donor_phone: phone || "",
        prayer_intention: prayer || "Not specified",
      },
    });

    return res.json({
      success: true,
      paymentLinkId: paymentLink.id,
      shortUrl: paymentLink.short_url,
      amount: paymentLink.amount,
      status: paymentLink.status,
    });

  } catch (error) {
    console.error("UPI Payment Link creation error:", {
      message: error.message,
      statusCode: error.statusCode,
      description: error.error?.description,
      reason: error.error?.reason,
      field: error.error?.field,
    });
  
    return res.status(500).json({
      error: error.error?.description || error.message,
      reason: error.error?.reason,
    });
  }

// Verify payment and save the contribution
app.post("/verify-payment", async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({
        success: false,
        error: "Missing payment verification details.",
      });
    }

    const generatedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const expected = Buffer.from(generatedSignature);
    const received = Buffer.from(razorpay_signature);

    if (
      expected.length !== received.length ||
      !crypto.timingSafeEqual(expected, received)
    ) {
      return res.status(400).json({
        success: false,
        error: "Invalid payment signature.",
      });
    }

    // Confirm payment and order directly with Razorpay
    const payment = await razorpay.payments.fetch(razorpay_payment_id);
    const order = await razorpay.orders.fetch(razorpay_order_id);

    if (
      payment.order_id !== order.id ||
      payment.status !== "captured" ||
      payment.amount !== order.amount ||
      payment.currency !== "INR"
    ) {
      return res.status(400).json({
        success: false,
        error: "Payment has not been successfully captured.",
      });
    }

    const contributions = readContributions();

    // Avoid adding the same payment twice
    const existingContribution = contributions.find(
      (item) => item.paymentId === razorpay_payment_id
    );

    if (existingContribution) {
      return res.json({
        success: true,
        contribution: existingContribution,
        contributions,
        total: contributions.reduce((sum, item) => sum + item.amount, 0),
        emailSent,
      });
    }

    const contribution = {
      paymentId: razorpay_payment_id,
      donorName: order.notes?.donor_name || "Anonymous",
      amount: payment.amount / 100,
      createdAt: new Date().toISOString(),
    };

    contributions.unshift(contribution);
    saveContributions(contributions);


// Send acknowledgement email independently
const emailSent = await sendDonationEmail(contribution);

if (emailSent) {
  contribution.emailStatus = "sent";
  contribution.emailSentAt = new Date().toISOString();
} else {
  contribution.emailStatus = "failed";
}

// Update the stored contribution with email status
saveContributions(contributions);

    const total = contributions.reduce(
      (sum, item) => sum + item.amount,
      0
    );

    res.json({
      success: true,
      contribution,
      contributions,
      total,
    });
  } catch (error) {
    console.error("Payment verification error:", error);
    res.status(500).json({
      success: false,
      error: "Unable to verify and save the contribution.",
    });
  }
});

// Fetch contributor list and collected total
app.get("/contributions", (req, res) => {
  try {
    const contributions = readContributions();

    const total = contributions.reduce(
      (sum, item) => sum + item.amount,
      0
    );

    res.json({
      contributions,
      total,
    });
  } catch (error) {
    console.error("Contribution retrieval error:", error);
    res.status(500).json({
      error: "Unable to retrieve contributions.",
    });
  }
});


app.listen(process.env.PORT || 5000, () => {
  console.log(`Payment server running on port ${process.env.PORT || 5000}`);
});
