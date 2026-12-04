
import { useState } from "react";
import type { FormEvent } from "react";
import { User, Phone, Mail, ShieldCheck } from "lucide-react";

export interface CustomerDetails {
  name: string;
  phone: string;
  email: string;
}

interface Props {
  onSubmit: (d: CustomerDetails) => void;
  onCancel: () => void;
}

export default function BookingForm({ onSubmit, onCancel }: Props) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");

  function submit(e: FormEvent) {
    e.preventDefault();

    if (!/^[6-9]\d{9}$/.test(phone)) {
      alert("Enter a valid 10-digit Indian mobile number.");
      return;
    }

    onSubmit({
      name: name.trim(),
      phone,
      email: email.trim(),
    });
  }

  return (
    <form className="booking-form" onSubmit={submit}>
      <span className="eyebrow">ONE LAST STEP</span>

      <h2>Who's watching?</h2>

      <p>Enter your details to proceed with secure payment.</p>

      <label>
        Full name
        <div className="form-input-wrapper">
          <User size={17} />
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            minLength={2}
            required
          />
        </div>
      </label>

      <label>
        Mobile number
        <div className="form-input-wrapper">
          <Phone size={17} />
          <input
            type="tel"
            value={phone}
            onChange={(e) =>
              setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))
            }
            placeholder="10-digit mobile number"
            pattern="[6-9][0-9]{9}"
            required
          />
        </div>
      </label>

      <label>
        Email address
        <div className="form-input-wrapper">
          <Mail size={17} />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
          />
        </div>
      </label>

      <button className="btn-primary full" type="submit">
        Proceed to Payment
      </button>

      <button
        className="clear-seats"
        type="button"
        onClick={onCancel}
      >
        Go back
      </button>

      <div className="secure-note">
        <ShieldCheck size={15} />
        Secure payment powered by Razorpay
      </div>
    </form>
  );
}
