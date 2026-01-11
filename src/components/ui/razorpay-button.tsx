"use client"

import { useState } from "react";
import { Button } from "./button";
import { createRazorpayOrder } from "~/lib/razorpay";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

interface RazorpayButtonProps {
  credits: number;
  className?: string;
  children: React.ReactNode;
  onSuccess?: () => void;
}

declare global {
  interface Window {
    Razorpay: any;
  }
}

export function RazorpayButton({ credits, className, children, onSuccess }: RazorpayButtonProps) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handlePayment = async () => {
    setLoading(true);
    try {
      // Call server action directly
      const order = await createRazorpayOrder(credits);
      
      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency,
        name: "Victoria AI",
        description: `${credits} Victoria AI Credits (₹${credits * 3})`,
        order_id: order.id,
        handler: async function (response: any) {
          try {
            setLoading(true); // Show loading during verification
            
            // Call API route for verification
            const verifyResponse = await fetch('/api/razorpay/verify', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                paymentId: response.razorpay_payment_id,
                orderId: response.razorpay_order_id,
                signature: response.razorpay_signature
              })
            });

            if (!verifyResponse.ok) {
              throw new Error('Payment verification failed');
            }

            const result = await verifyResponse.json();
            toast.success(`Payment successful! ${result.credits} credits added to your account.`);
            
            // Call success callback to refetch data
            if (onSuccess) {
              setTimeout(() => onSuccess(), 500); 
            }
            setLoading(false);
          } catch (error) {
            console.error("Payment verification failed:", error);
            toast.error("Payment verification failed. Please contact support.");
            setLoading(false);
          }
        },
        prefill: {
          name: "User",
          email: "user@example.com",
        },
        theme: {
          color: "#8B5CF6",
        },
        modal: {
          ondismiss: function() {
            setLoading(false);
          }
        }
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (error) {
      console.error("Payment initiation failed:", error);
      toast.error("Payment initiation failed. Please try again.");
      setLoading(false);
    }
  };

  return (
    <Button 
      onClick={handlePayment} 
      disabled={loading} 
      className={className}
    >
      {loading ? "Processing..." : children}
    </Button>
  );
}
