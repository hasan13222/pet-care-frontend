"use client";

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
import { fileInputStyle, Input } from "@/components/ui/input";
import { useRouter } from "next/navigation";
import { toast } from "@/hooks/use-toast";
import { useRef } from "react";
import { useUserSignup } from "@/hooks/auth.hooks";
import { IMAGE_TYPES } from "@/lib/imageFile";
import { newPasswordSchema } from "@/lib/password";

const FormSchema = z.object({
  email: z.string().email({
    message: "Invalid email address",
  }),
  name: z.string().min(2, "Must be at least 2 characters"),
  password: newPasswordSchema,
  phone: z.string().optional(),
  address: z.string().optional(),
});


export function SignupForm() {
  const router = useRouter();

  const { mutate: handleUserSignup, isPending } = useUserSignup();

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      phone: "",
      address: "",
    },
  });

  const userImageFileRef = useRef<HTMLInputElement>(null);

  function onSubmit(data: z.infer<typeof FormSchema>) {
    toast({
      title: "Please wait...",
      description: <p>Your account registration is ongoing.</p>,
    });
    handleUserSignup(
      { ...data, picture: userImageFileRef.current?.files?.[0] },
      { onSuccess: () => router.push("/login") }
    );
  }
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <>
              <FormItem>
                <FormLabel>Name</FormLabel>
                <FormControl>
                  <Input autoComplete="name" placeholder="Name" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            </>
          )}
        />
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <>
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input type="email" autoComplete="email" placeholder="Email" {...field} />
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
                  <Input type="password" autoComplete="new-password" placeholder="Password" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            </>
          )}
        />
        <FormField
          control={form.control}
          name="phone"
          render={({ field }) => (
            <>
              <FormItem>
                <FormLabel>Phone</FormLabel>
                <FormControl>
                  <Input type="tel" autoComplete="tel" placeholder="Phone" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            </>
          )}
        />
        <FormField
          control={form.control}
          name="address"
          render={({ field }) => (
            <>
              <FormItem>
                <FormLabel>Address</FormLabel>
                <FormControl>
                  <Input autoComplete="street-address" placeholder="Address" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            </>
          )}
        />
        <FormItem>
          <FormLabel>Profile Picture</FormLabel>
          <input
            ref={userImageFileRef}
            type="file"
            accept={IMAGE_TYPES}
            aria-label="Profile Picture"
            className={fileInputStyle}
          />
        </FormItem>
        <div className="flex justify-between">
          <Button size="lg" type="submit" disabled={isPending}>
            Signup
          </Button>
        </div>
        <hr className="border-line" />
        <div className="flex justify-between items-center">
          <p className="text-sm text-muted">Already Signed Up?</p>
          <Button
            onClick={() => router.push("/login")}
            type="button"
            variant="outline"
          >
            Login
          </Button>
        </div>
      </form>
    </Form>
  );
}
