/*
import { useState } from "react";
import "./Donation.css";

const options = [
  { people: 1, amount: 51 },
  { people: 5, amount: 255 },
  { people: 10, amount: 510 },
  { people: 20, amount: 1020 },
  { people: 50, amount: 2550 },
];

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);

    document.body.appendChild(script);
  });
}


function numberToWords(num) {
  if (!Number.isInteger(num) || num < 0) return "";

  if (num === 0) return "Zero";

  const ones = [
    "", "One", "Two", "Three", "Four", "Five",
    "Six", "Seven", "Eight", "Nine", "Ten",
    "Eleven", "Twelve", "Thirteen", "Fourteen",
    "Fifteen", "Sixteen", "Seventeen", "Eighteen",
    "Nineteen",
  ];

  const tens = [
    "", "", "Twenty", "Thirty", "Forty",
    "Fifty", "Sixty", "Seventy", "Eighty", "Ninety",
  ];

  function belowThousand(n) {
    let words = "";

    if (n >= 100) {
      words += ones[Math.floor(n / 100)] + " Hundred";
      n %= 100;

      if (n > 0) words += " ";
    }

    if (n >= 20) {
      words += tens[Math.floor(n / 10)];
      n %= 10;

      if (n > 0) words += " " + ones[n];
    } else if (n > 0) {
      words += ones[n];
    }

    return words;
  }

  const units = [
    { value: 10000000, label: "Crore" },
    { value: 100000, label: "Lakh" },
    { value: 1000, label: "Thousand" },
    { value: 1, label: "" },
  ];

  let words = "";
  let remaining = num;

  for (const unit of units) {
    if (remaining >= unit.value) {
      const part = Math.floor(remaining / unit.value);

      words += belowThousand(part);

      if (unit.label) {
        words += " " + unit.label;
      }

      remaining %= unit.value;

      if (remaining > 0) words += " ";
    }
  }

  return words + " Only";
}


function Donation() {
  const [selected, setSelected] = useState(51);
  const [custom, setCustom] = useState("");
  const [email, setEmail] = useState("");
  const [prayer, setPrayer] = useState("");
  const [phone, setPhone] = useState("");
  const [donorName, setDonorName] = useState("");
  const [loading, setLoading] = useState(false);
  const [successDonation, setSuccessDonation] = useState(null);

  const amount = custom === "" ? selected : Number(custom);

  const resetForm = () => {
    setSelected(51);
    setCustom("");
    setEmail("");
    setPrayer("");
    setPhone("");
    setDonorName("");
  };

  const handlePayment = async () => {
    if (!Number.isInteger(amount) || amount < 51) {
      alert("The minimum contribution is ₹51.");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(phone)) {
      alert("Please enter a valid 10-digit Indian mobile number.");
      return;
    }

    if (!donorName.trim()) {
      alert("Please enter your name.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      alert("Please enter a valid email address.");
      return;
    }

    setLoading(true);

    try {
      const scriptLoaded = await loadRazorpayScript();

      if (!scriptLoaded) {
        throw new Error("Unable to load Razorpay Checkout.");
      }

      const orderResponse = await fetch(
        "http://localhost:5000/create-order",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            amount,
            donorName,
            email,
            phone,
            prayer,
          }),
        }
      );

      const orderData = await orderResponse.json();

      if (!orderResponse.ok) {
        throw new Error(
          orderData.error || "Unable to create payment order."
        );
      }

      const paymentOptions = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "Maha Deepam Annadhanam Seva",
        description: "Annadhanam Contribution",
        order_id: orderData.orderId,

        prefill: {
          email,
          contact: `+91${phone}`,
        },

        config: {
          display: {
            blocks: {
              banks: {
                name: "Pay using Netbanking",
                instruments: [{ method: "netbanking" }],
              },
            },
            sequence: ["block.banks"],
            preferences: {
              show_default_blocks: false,
            },
          },
        },

        handler: async function (response) {
          try {
            const verifyResponse = await fetch(
              "http://localhost:5000/verify-payment",
              {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                },
                body: JSON.stringify(response),
              }
            );

            const verifyData = await verifyResponse.json();

            if (!verifyResponse.ok || !verifyData.success) {
              alert(
                verifyData.error ||
                "Payment verification failed. Please contact support."
              );
              return;
            }

            const contribution = verifyData.contribution || {
              donorName: donorName.trim(),
              amount,
            };

            setSuccessDonation(contribution);
            resetForm();

            // Tell the tracker to fetch the latest contributions
            window.dispatchEvent(new Event("donationsUpdated"));
          } catch (error) {
            console.error("Verification error:", error);
            alert(
              "Payment was completed, but verification could not be confirmed. Please contact support before trying another payment."
            );
          }
        },

        modal: {
          ondismiss: function () {
            console.log("Payment window closed.");
          },
        },
      };

      const razorpay = new window.Razorpay(paymentOptions);

      razorpay.on("payment.failed", function (response) {
        alert(
          response.error.description ||
          "Payment failed. Please try again."
        );
      });

      razorpay.open();
    } catch (error) {
      console.error("Payment error:", error);
      alert(error.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="donation-page">
      <div className="donation-card">

        <div className="donation-header">
          <span>🪔</span>
          <h1>Maha Deepam</h1>
          <h2>Annadhanam Seva</h2>
          <p>
            Feed an Adiyavar. Offer a Prayer.
            Seek Divine Blessings.
          </p>
        </div>

        {successDonation ? (
          <div className="donation-content">
            <div className="thank-you-panel">
              <h2>🙏 Thank You!</h2>
              <p>Your contribution has been received successfully.</p>

              <h3>{successDonation.donorName}</h3>

              <strong>
                ₹{Number(successDonation.amount).toLocaleString("en-IN")}
              </strong>

              <p>Your generosity helps make Annadhanam Seva possible.</p>

              <button
                type="button"
                className="payment-button"
                onClick={() => setSuccessDonation(null)}
              >
                Make Another Donation →
              </button>
            </div>
          </div>
        ) : (
          <div className="donation-content">

            <h3>Choose Your Sponsorship</h3>
            <p>₹51 for one person for one day.</p>

            <div className="sponsorship-grid">
              {options.map((item) => (
                <button
                  type="button"
                  key={item.people}
                  className={
                    selected === item.amount && custom === ""
                      ? "sponsor-option active"
                      : "sponsor-option"
                  }
                  onClick={() => {
                    setSelected(item.amount);
                    setCustom("");
                  }}
                >
                  <strong>
                    ₹{item.amount.toLocaleString("en-IN")}
                  </strong>

                  <span>
                    {item.people}{" "}
                    {item.people === 1 ? "Person" : "People"}
                  </span>
                </button>
              ))}
            </div>

            <label htmlFor="customAmount">
              Custom Contribution
            </label>

            <input
              id="customAmount"
              type="number"
              min="51"
              step="1"
              placeholder="Enter any amount in ₹"
              value={custom}
              onChange={(e) => setCustom(e.target.value)}
            />

            <label htmlFor="donorName">Contributor Name</label>

            <input
              id="donorName"
              type="text"
              placeholder="Enter your full name"
              value={donorName}
              onChange={(e) => setDonorName(e.target.value)}
            />

            <label htmlFor="donorPhone">Mobile Number</label>

            <input
              id="donorPhone"
              type="tel"
              placeholder="Enter your 10-digit mobile number"
              maxLength="10"
              value={phone}
              onChange={(e) =>
                setPhone(e.target.value.replace(/\D/g, ""))
              }
            />

            <label htmlFor="donorEmail">Email Address</label>

            <input
              id="donorEmail"
              type="email"
              placeholder="Your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <label htmlFor="prayer">
              Prayer Intention (Optional)
            </label>

            <select
              id="prayer"
              value={prayer}
              onChange={(e) => setPrayer(e.target.value)}
            >
              <option value="">Select your prayer intention</option>
              <option value="Family harmony">Family harmony</option>
              <option value="Ancestral blessings">Ancestral blessings</option>
              <option value="Financial relief">Financial relief</option>
              <option value="Health and wellbeing">
                Health and wellbeing
              </option>
              <option value="Personal prayer">Personal prayer</option>
            </select>

            <div className="total-section">
              <span>Your Contribution</span>
              <strong>
                ₹{Number.isFinite(amount)
                  ? amount.toLocaleString("en-IN")
                  : "0"}
              </strong>
              <p className="amount-in-words">
  Rupees {numberToWords(amount)}
</p>
            </div>


            <button
              type="button"
              className="payment-button"
              onClick={handlePayment}
              disabled={loading}
            >
              {loading ? "Connecting to Razorpay..." : "Proceed to Pay →"}
            </button>

            <p className="payment-note">
              Secure payments powered by Razorpay
            </p>

          </div>
        )}
      </div>
    </main>
  );
}

export default Donation; */


import { useState } from "react";
import "./Donation.css";

function Donation() {
  const amount = 71;

  const [email, setEmail] = useState("");
  const [prayer, setPrayer] = useState("");
  const [phone, setPhone] = useState("");
  const [donorName, setDonorName] = useState("");
  const [loading, setLoading] = useState(false);

  const resetForm = () => {
    setEmail("");
    setPrayer("");
    setPhone("");
    setDonorName("");
  };

  const handlePayment = () => {
    if (!donorName.trim()) {
      alert("Please enter your name.");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(phone)) {
      alert("Please enter a valid 10-digit Indian mobile number.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      alert("Please enter a valid email address.");
      return;
    }

    // Redirect to the existing Razorpay payment page.
    // Payment confirmation will be handled separately.
    setLoading(true);

    window.location.href = "https://rzp.io/rzp/ojn6oa7";
  };

  return (
    <main className="donation-page">
      <div className="donation-card">

        <div className="donation-header">
          <span>🪔</span>
          <h1>Mahara Jothi</h1>
          <h2>Iyyappa Annadhana Sevai</h2>
          <p>
            Feed an Adiyavar. Offer a Prayer.
            Seek Divine Blessings.
          </p>
        </div>

        <div className="donation-content">

          <h3>Annadhana Seva Contribution</h3>
          <p>₹71 for one person for one day.</p>

          <label htmlFor="donorName">
            Contributor Name
          </label>

          <input
            id="donorName"
            type="text"
            placeholder="Enter your full name"
            value={donorName}
            onChange={(e) => setDonorName(e.target.value)}
          />

          <label htmlFor="donorPhone">
            Mobile Number
          </label>

          <input
            id="donorPhone"
            type="tel"
            placeholder="Enter your 10-digit mobile number"
            maxLength="10"
            value={phone}
            onChange={(e) =>
              setPhone(e.target.value.replace(/\D/g, ""))
            }
          />

          <label htmlFor="donorEmail">
            Email Address
          </label>

          <input
            id="donorEmail"
            type="email"
            placeholder="Your email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <label htmlFor="prayer">
            Prayer Intention (Optional)
          </label>

          <select
            id="prayer"
            value={prayer}
            onChange={(e) => setPrayer(e.target.value)}
          >
            <option value="">
              Select your prayer intention
            </option>
            <option value="Family harmony">
              Family harmony
            </option>
            <option value="Ancestral blessings">
              Ancestral blessings
            </option>
            <option value="Financial relief">
              Financial relief
            </option>
            <option value="Health and wellbeing">
              Health and wellbeing
            </option>
            <option value="Personal prayer">
              Personal prayer
            </option>
          </select>

          <div className="total-section">
            <span>Your Contribution</span>
            <strong>₹{amount}</strong>
            <p className="amount-in-words">
              Rupees Seventy One Only
            </p>
          </div>

          <button
            type="button"
            className="payment-button"
            onClick={handlePayment}
            disabled={loading}
          >
            {loading
              ? "Redirecting to Razorpay..."
              : "Proceed to Pay →"}
          </button>

          <p className="payment-note">
            Secure payments powered by Razorpay
          </p>

        </div>
      </div>
    </main>
  );
}

export default Donation;

