import { NextRequest, NextResponse } from "next/server";
import { auth, currentUser } from "@clerk/nextjs/server";
import Razorpay from "razorpay";
import { db } from "~/server/db";

const razorpay = new Razorpay({
  key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
});

export async function POST(request: NextRequest) {
  try {
    console.log("Razorpay verify route hit!");
    
    // Try to get userId, but don't fail if not authenticated
    let userId: string | null = null;
    try {
      const authResult = await auth();
      userId = authResult.userId;
    } catch (error) {
      console.log("Auth failed, proceeding without userId:", error);
    }
    
    if (!userId) {
      console.log("No userId found, but continuing with verification");
    }

    const { paymentId, orderId, signature } = await request.json();
    console.log("Payment data received:", { paymentId, orderId, signature: signature?.substring(0, 10) + "..." });

    const crypto = require('crypto');
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET!)
      .update(orderId + '|' + paymentId)
      .digest('hex');

    console.log("Signature verification:", { 
      expected: expectedSignature.substring(0, 10) + "...", 
      received: signature?.substring(0, 10) + "..." 
    });

    if (expectedSignature === signature) {
      // Get the order details to find credits
      const order = await razorpay.orders.fetch(orderId);
      const credits = parseInt(String(order.notes?.credits || '0'));
      
      console.log("Order fetched, credits:", credits);
      
          if (credits > 0 && userId) {
      // First, ensure user exists in database
      const existingUser = await db.user.findUnique({
        where: { id: userId }
      });

      if (!existingUser) {
        // Get user details from Clerk
        const user = await currentUser();
        if (!user?.emailAddresses?.[0]?.emailAddress) {
          return NextResponse.json({ error: 'User email not found' }, { status: 400 });
        }
        
        // Create user if doesn't exist
        await db.user.create({
          data: {
            id: userId,
            EmailAddress: user.emailAddresses[0].emailAddress,
            credits: credits 
          }
        });
        console.log("User created with credits:", credits);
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
        console.log("User credits updated:", credits);
      }

      // Record transaction separately to avoid blocking
      db.razorpayTransaction.create({
        data: {
          userId: userId,
          credits: credits
        }
      }).catch((err: any) => console.error('Transaction recording failed:', err));
    } else if (credits > 0 && !userId) {
      console.log("Credits verified but no userId, skipping database update");
    }

      return NextResponse.json({ 
        verified: true, 
        paymentId, 
        orderId, 
        credits 
      });
    } else {
      console.log("Signature verification failed");
      return NextResponse.json({ error: 'Payment verification failed' }, { status: 400 });
    }
  } catch (error) {
    console.error('Payment verification error:', error);
    return NextResponse.json({ 
      error: 'Payment processed but failed to update credits. Please contact support.' 
    }, { status: 500 });
  }
}
