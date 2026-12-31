"use client";
import { useState } from "react";
import { CardElement, useElements, useStripe } from "@stripe/react-stripe-js";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { usePaymentPost } from "@/hooks/post.hooks";
import { useGetMyProfile } from "@/hooks/user.hooks";

// Stripe draws the field in its own frame, which can not read the theme. These are
// `paragraph`, `muted` and `danger` from tailwind.config.ts.
const cardOptions = {
  style: {
    base: {
      fontSize: "16px",
      color: "#0a1016",
      "::placeholder": { color: "#51606f" },
    },
    invalid: { color: "#b42318" },
  },
};

const PremiumUnlock = ({ postId }: { postId: string }) => {
  const [open, setOpen] = useState(false);
  const stripe = useStripe();
  const elements = useElements();
  const { data: userData } = useGetMyProfile();

  const chargeCard = async (clientSecret: string) => {
    const card = elements?.getElement(CardElement);
    if (!stripe || !card) {
      throw new Error("The card form is not ready. Please try again.");
    }

    const { error: cardError, paymentMethod } = await stripe.createPaymentMethod({
      type: "card",
      card,
      billing_details: {
        name: userData?.data?.name,
        email: userData?.data?.email,
      },
    });
    if (cardError) {
      throw new Error(cardError.message);
    }

    // The open dialog would block the bank's own window (3-D Secure).
    setOpen(false);
    const { error } = await stripe.confirmCardPayment(clientSecret, {
      payment_method: paymentMethod.id,
    });
    if (error) {
      throw new Error(error.message);
    }
  };

  const { mutate: pay, isPending } = usePaymentPost(postId, chargeCard);

  return (
    <AlertDialog
      open={open}
      onOpenChange={(value) => !isPending && setOpen(value)}
    >
      <AlertDialogTrigger asChild>
        <Button variant="link" disabled={isPending}>
          {isPending ? "Payment is ongoing..." : "See Full Content for $20"}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Please Pay $20 to see full content.</AlertDialogTitle>
          <AlertDialogDescription>
            Enter your card details. You pay once for this post.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <CardElement options={cardOptions} />
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
          <Button
            onClick={() => pay(undefined, { onSuccess: () => setOpen(false) })}
            disabled={isPending || !stripe}
          >
            Pay $20
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default PremiumUnlock;
