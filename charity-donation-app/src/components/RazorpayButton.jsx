import { useEffect, useRef } from "react";

function RazorpayButton() {
  const formRef = useRef(null);

  useEffect(() => {
    const form = formRef.current;
    if (!form) return;

    const script = document.createElement("script");

    script.src =
      "https://checkout.razorpay.com/v1/payment-button.js";

    script.async = true;
    script.dataset.payment_button_id = "pl_U234d91oZJGBET";

    form.appendChild(script);

    return () => {
      form.innerHTML = "";
    };
  }, []);

  return (
    <div className="razorpay-button-container">
      <form ref={formRef}></form>
    </div>
  );
}

export default RazorpayButton;