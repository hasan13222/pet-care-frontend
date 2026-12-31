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
import { FaEdit } from "react-icons/fa";
import { UpdateProfileForm } from "@/components/form/ProfileUpdateForm";
import { useState } from "react";
const ProfileEditComp = ({ userInfo }: any) => {
  const [alertOpen, setAlertOpen] = useState(false);
  return (
    <AlertDialog
      onOpenChange={setAlertOpen}
      open={alertOpen}
    >
      <AlertDialogTrigger asChild>
        <button aria-label="Edit profile">
          <FaEdit className="font-light text-gray-500" />
        </button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogDescription className="overflow-auto h-[calc(100vh-100px)]">
            <UpdateProfileForm
              onSaved={() => setAlertOpen(false)}
              userInfo={userInfo}
            />
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default ProfileEditComp;
