/* eslint-disable react/no-unescaped-entities */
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
import { Input } from "@/components/ui/input";
import { useRouter } from "next/navigation";
import { toast } from "@/hooks/use-toast";
import { useRef } from "react";
import { useUserSignup } from "@/hooks/auth.hooks";
import { IMAGE_TYPES } from "@/lib/imageFile";

const FormSchema = z.object({
  email: z.string().email({
    message: "Invalid email address",
  }),
  name: z.string().min(2, "Must be at least 2 characters"),
  password: z.string().min(4, "Must be at least 4 characters"),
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
    handleUserSignup(
      { ...data, picture: userImageFileRef.current?.files?.[0] },
      { onSuccess: () => router.push("/login") }
    );
  }
  if (isPending) {
    toast({
      title: "Please wait...",
      description: <p>Your account registration is ongoing.</p>,
    });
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
                  <Input placeholder="Name" {...field} />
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
                  <Input type="email" placeholder="Email" {...field} />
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
                  <Input type="password" placeholder="password" {...field} />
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
                  <Input type="number" placeholder="Phone" {...field} />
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
                  <Input placeholder="Address" {...field} />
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
            placeholder="Profile Picture"
          />
        </FormItem>
        <div className="flex justify-between">
          <Button size="lg" className="bg-primary font-bold" type="submit" disabled={isPending}>
            Signup
          </Button>
        </div>
        <hr />
        <div className="flex justify-between items-center">
          <p className="text-center text-gray-500">Already Signed Up?</p>
          <Button
            onClick={() => router.push("/login")}
            type="button"
            className="bg-accent"
          >
            Login
          </Button>
        </div>
      </form>
    </Form>
  );
}
