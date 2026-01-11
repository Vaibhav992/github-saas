"use server"

import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Razorpay from "razorpay";

const razorpay = new Razorpay({
  key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
});

export async function createRazorpayOrder(credits: number) {
  const { userId } = await auth();
  if (!userId) throw new Error('Unauthorized');
  
  const amount = credits * 3 * 100;
  
  const options = {
    amount: amount,
    currency: "INR",
    receipt: `order_${Date.now()}`,
    notes: {
      credits: credits.toString(),
      userId: userId,
    },
  };

  try {
    const order = await razorpay.orders.create(options);
    return order;
  } catch (error) {
    console.error('Error creating Razorpay order:', error);
    throw new Error('Failed to create payment order');
  }
}

import { db } from "~/server/db";

export async function verifyPayment(paymentId: string, orderId: string, signature: string) {
  const { userId } = await auth();
  if (!userId) throw new Error('Unauthorized');

  const crypto = require('crypto');
  const expectedSignature = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET!)
    .update(orderId + '|' + paymentId)
    .digest('hex');

  if (expectedSignature === signature) {
    try {
      // Get the order details to find credits
      const order = await razorpay.orders.fetch(orderId);
      const credits = parseInt(String(order.notes?.credits || '0'));
      
      if (credits > 0) {
        // First, ensure user exists in database
        const existingUser = await db.user.findUnique({
          where: { id: userId }
        });

        if (!existingUser) {
          // Get user details from Clerk
          const user = await currentUser();
          if (!user?.emailAddresses?.[0]?.emailAddress) {
            throw new Error('User email not found');
          }
          
          // Create user if doesn't exist
          await db.user.create({
            data: {
              id: userId,
              EmailAddress: user.emailAddresses[0].emailAddress,
              credits: credits 
            }
          });
        } else {
          // Update existing user's credits
          await db.user.update({
            where: { id: userId },
            data: {
              credits: {
                increment: credits
              }
            }
          });
        }
        // Record transaction separately to avoid blocking
        db.razorpayTransaction.create({
          data: {
            userId: userId,
            credits: credits
          }
        }).catch((err: any) => console.error('Transaction recording failed:', err));
      }

      return { verified: true, paymentId, orderId, credits };
    } catch (dbError) {
      console.error('Database update failed:', dbError);
      throw new Error('Payment processed but failed to update credits. Please contact support.');
    }
  } else {
    throw new Error('Payment verification failed');
  }
}
