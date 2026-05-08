import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { CreditCard, Lock } from "lucide-react";

/**
 * Paystack inline checkout component.
 * Requires PAYSTACK_PUBLIC_KEY to be set.
 * On success, calls onSuccess(reference) — parent should then enroll the user.
 */
export default function PaystackCheckout({ course, user, onSuccess }) {
  const [loading, setLoading] = useState(false);

  const handlePay = () => {
    if (!window.PaystackPop) {
      alert("Paystack could not load. Please check your connection and try again.");
      return;
    }

    setLoading(true);
    const amount = Math.round((course.price || 0) * 100); // kobo/pesewas
    const currency = course.currency || "GHS";

    const handler = window.PaystackPop.setup({
      key: import.meta.env.VITE_PAYSTACK_PUBLIC_KEY || "",
      email: user.email,
      amount,
      currency,
      ref: `reathuta_${course.id}_${Date.now()}`,
      metadata: {
        course_id: course.id,
        user_id: user.id,
        custom_fields: [
          { display_name: "Course", variable_name: "course_title", value: course.title },
        ],
      },
      callback: (response) => {
        setLoading(false);
        onSuccess(response.reference);
      },
      onClose: () => {
        setLoading(false);
      },
    });

    handler.openIframe();
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between bg-blue-50 rounded-xl p-4">
        <div>
          <p className="text-sm text-slate-500">Course Price</p>
          <p className="text-2xl font-bold text-slate-900">
            {course.currency || "GHS"} {(course.price || 0).toFixed(2)}
          </p>
        </div>
        <Lock className="w-6 h-6 text-blue-400" />
      </div>
      <Button
        className="w-full bg-blue-600 hover:bg-blue-700 h-12 text-base font-semibold"
        onClick={handlePay}
        disabled={loading}
      >
        <CreditCard className="w-4 h-4 mr-2" />
        {loading ? "Opening checkout..." : `Pay ${course.currency || "GHS"} ${(course.price || 0).toFixed(2)}`}
      </Button>
      <p className="text-xs text-center text-slate-400 flex items-center justify-center gap-1">
        <Lock className="w-3 h-3" /> Secured by Paystack
      </p>
    </div>
  );
}