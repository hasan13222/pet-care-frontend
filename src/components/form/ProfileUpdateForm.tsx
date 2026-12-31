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
import { useEffect, useRef } from "react";
import Image from "next/image";
import avatar from "@/assets/images/man.png";
import { useUpdateProfile } from "@/hooks/user.hooks";
import { IMAGE_TYPES } from "@/lib/imageFile";
import { profileText } from "@/lib/text";

const FormSchema = z.object({
  name: z.string().min(2),
  phone: z.string().optional(),
  address: z.string().optional(),
});

const toFormValues = (userInfo: any) => ({
  name: profileText(userInfo?.name),
  phone: profileText(userInfo?.phone),
  address: profileText(userInfo?.address),
});

export function UpdateProfileForm({ userInfo, onSaved }: any) {
  const { mutate: updateProfile, isPending } = useUpdateProfile();
  const userImageFileRef = useRef<HTMLInputElement>(null);

  function onSubmit(data: z.infer<typeof FormSchema>) {
    toast({
      title: "Please wait...",
      description: <p>Your profile update is ongoing.</p>,
    });
    updateProfile(
      { ...data, picture: userImageFileRef.current?.files?.[0] },
      { onSuccess: onSaved }
    );
  }

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: toFormValues(userInfo),
  });
  const { reset } = form;
  useEffect(() => {
    if (userInfo) {
      reset(toFormValues(userInfo));
    }
  }, [userInfo, reset]);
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
        <div>
          <Image
            src={userInfo?.profile_picture || avatar}
            width={200}
            height={100}
            alt="profile"
          />
        </div>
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
            Update
          </Button>
        </div>
      </form>
    </Form>
  );
}
