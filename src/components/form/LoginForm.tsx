/* eslint-disable react/no-unescaped-entities */
"use client";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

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
import { useRouter } from "next/navigation";
import { toast } from "@/hooks/use-toast";
import { useRef } from "react";
import { currentPasswordSchema } from "@/lib/password";
import { useUserForgetPassword, useUserLogin } from "@/hooks/auth.hooks";

const FormSchema = z.object({
  email: z.string().email({
    message: "Invalid email address",
  }),
  password: currentPasswordSchema,
});

export function LoginForm() {
  const { mutate: handleUserLogin, isPending } = useUserLogin();

  const router = useRouter();

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(data: z.infer<typeof FormSchema>) {
    toast({
      title: "Please wait...",
      description: <p>You are logging in.</p>,
    });
    handleUserLogin(data);
  }

  // handle forget password
  const { mutate: sendLink } = useUserForgetPassword();
  const forgetPassEmailRef = useRef<HTMLInputElement>(null);
  function forgetPasswordHandler() {
    sendLink({
      email: forgetPassEmailRef.current!.value,
    });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <>
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input autoComplete="email" inputMode="email" placeholder="Email" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            </>
          )}
        />
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <>
              <FormItem>
                <FormLabel>Password</FormLabel>
                <FormControl>
                  <Input type="password" autoComplete="current-password" placeholder="Password" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            </>
          )}
        />
        <div className="flex items-center justify-between">
          <Button size="lg" type="submit" disabled={isPending}>
            Login
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button type="button" variant="link">
                Forgot Password?
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Reset your password</AlertDialogTitle>
                <AlertDialogDescription>
                  Provide your email to get a link to reset your password.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <Input
                type="email"
                autoComplete="email"
                aria-label="Email for the reset link"
                ref={forgetPassEmailRef}
                placeholder="Email"
              />
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={forgetPasswordHandler}>
                  Send reset link
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
        <hr className="border-line" />
        <div className="flex justify-between items-center">
          <p className="text-sm text-muted">
            Don't have an account yet?
          </p>
          <Button
            onClick={() => router.push("/signup")}
            type="button"
            variant="outline"
          >
            Create Account
          </Button>
        </div>
      </form>
    </Form>
  );
}
