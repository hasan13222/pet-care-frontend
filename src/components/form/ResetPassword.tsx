/* eslint-disable react/no-unescaped-entities */
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

// import { toast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { toast } from "@/hooks/use-toast";
import { useUserResetPassword } from "@/hooks/auth.hooks";

const FormSchema = z.object({
  newPassword: z.string().min(4),
});

export function ResetPasswordForm({ token }: { token: string | null }) {
  const {
    mutate: handleUserResetPassword,
    isPending,
  } = useUserResetPassword();

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      newPassword: "",
    },
  });

  function onSubmit(data: z.infer<typeof FormSchema>) {
    handleUserResetPassword({ token: token!, ...data });
  }
  if (isPending) {
    toast({
      title: "Please wait...",
      description: <p>Your Password is changing.</p>,
    });
  }
  
  if (!token) {
    return <p>This reset link is incomplete. Open the full link from the email, or ask for a new one on the login page.</p>;
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        
        <FormField
          control={form.control}
          name="newPassword"
          render={({ field }) => (
            <>
              <FormItem>
                <FormLabel>New Password</FormLabel>
                <FormControl>
                  <Input type="password" placeholder="New Password" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            </>
          )}
        />
        <div className="flex justify-between">
          <Button size="lg" className="bg-primary font-bold" type="submit">
            Reset Password
          </Button>
        </div>
      </form>
    </Form>
  );
}
