
import { useEffect, useState } from "react";
import "./DonationTracker.css";

const initialDonors = [
  { name: "Punitha B", amount: 510 },
  { name: "Ramya R", amount: 51 },
  { name: "Tejus Krishna", amount: 255 },
  { name: "Neel Kishore", amount: 51 },
  { name: "Aruna P", amount: 1020 },
];

const target = 500000;

function DonationTracker() {
  const [newDonors, setNewDonors] = useState([]);
  const [newCollected, setNewCollected] = useState(0);

  useEffect(() => {
    const fetchContributions = async () => {
      try {
        const response = await fetch(
          "http://localhost:5000/contributions"
        );

        if (!response.ok) {
          throw new Error("Unable to fetch contributions.");
        }

        const data = await response.json();

        setNewDonors(data.contributions || []);
        setNewCollected(data.total || 0);
      } catch (error) {
        console.error("Tracker fetch error:", error);
      }
    };

    fetchContributions();

    window.addEventListener("donationsUpdated", fetchContributions);

    return () => {
      window.removeEventListener("donationsUpdated", fetchContributions);
    };
  }, []);

  const initialCollected = initialDonors.reduce(
    (total, donor) => total + donor.amount,
    0
  );

  const collected = initialCollected + newCollected;
  const progress = Math.min((collected / target) * 100, 100);
  const remaining = Math.max(target - collected, 0);

  const allDonors = [
    ...newDonors.map((donor) => ({
      id: donor.paymentId,
      name: donor.donorName,
      amount: donor.amount,
    })),
    ...initialDonors,
  ];

  return (
    <aside className="donation-tracker">

      <section className="tracker-panel">
        <h2>Recent Contributors</h2>

        <p className="tracker-subtitle">
          Every contribution makes a difference.
        </p>

        <div className="donor-list">
          {allDonors.map((donor, index) => (
            <div className="donor-row" key={donor.id || index}>
              <span>{donor.name}</span>
              <strong>
                ₹{Number(donor.amount).toLocaleString("en-IN")}
              </strong>
            </div>
          ))}
        </div>
      </section>

      <section className="tracker-panel goal-panel">
        <h2>Our Fundraising Goal</h2>

        <p className="goal-amount">
          ₹{collected.toLocaleString("en-IN")}
        </p>

        <p className="tracker-subtitle">
          collected of ₹{target.toLocaleString("en-IN")}
        </p>

        <div className="progress-track">
          <div
            className="progress-fill"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="progress-label">
          <span>{progress.toFixed(2)}% achieved</span>
          <span>100%</span>
        </div>

        <p className="remaining-amount">
          ₹{remaining.toLocaleString("en-IN")} remaining
        </p>
      </section>

    </aside>
  );
}

export default DonationTracker;
