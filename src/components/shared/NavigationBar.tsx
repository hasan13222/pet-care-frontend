"use client";
import React, { useContext } from "react";
import { NavigationMenuComp } from "./NavigationMenu";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { PawPrint } from "lucide-react";
import Avatar from "./Avatar";
import { useRouter } from "next/navigation";
import { Button } from "../ui/button";
import { AuthContext } from "@/provider/AuthProvider";
import { useUserLogout } from "@/hooks/auth.hooks";
import { useGetMyProfile } from "@/hooks/user.hooks";
import Link from "next/link";

const NavigationBar = () => {
  const router = useRouter();

  const {user} = useContext(AuthContext);

  const { data: userData } = useGetMyProfile();
  const { mutate: handleLogout } = useUserLogout();

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-line bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link
          href="/"
          className="flex items-center gap-2 rounded-md text-2xl font-bold text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
        >
          <PawPrint aria-hidden className="h-6 w-6" />
          PTC
        </Link>
        <NavigationMenuComp />
        <div className="user_profile flex gap-2 items-center">
          {!user && (
            <Button onClick={() => router.push("/signup")}>Signup</Button>
          )}
          {!user && (
            <Button variant="outline" onClick={() => router.push("/login")}>Login</Button>
          )}
          {user && (
            <DropdownMenu>
              <DropdownMenuTrigger className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2">
                <Avatar src={userData?.data?.profile_picture} size={40} alt="profile picture" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="min-w-[200px]">
                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="cursor-pointer" onClick={() => router.push("/profile")}>
                  Profile
                </DropdownMenuItem>
                <DropdownMenuItem className="cursor-pointer"
                  onClick={() => router.push("/change-password")}
                >
                  Change Password
                </DropdownMenuItem>
                <DropdownMenuItem className="cursor-pointer" onClick={() => handleLogout()}>
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
        </div>
      </header>
    </>
  );
};

export default NavigationBar;
