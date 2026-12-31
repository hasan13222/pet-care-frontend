"use client";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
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
        <Button aria-label="Edit profile" variant="ghost" size="icon" className="shrink-0 text-muted">
          <Pencil aria-hidden className="h-4 w-4" />
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent aria-describedby={undefined}>
        <AlertDialogHeader>
          <AlertDialogTitle>Edit profile</AlertDialogTitle>
        </AlertDialogHeader>
        <UpdateProfileForm
          onSaved={() => setAlertOpen(false)}
          userInfo={userInfo}
        />
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default ProfileEditComp;
