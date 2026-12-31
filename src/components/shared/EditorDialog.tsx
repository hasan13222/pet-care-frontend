"use client";
import { ReactNode, useState } from "react";
import dynamic from "next/dynamic";
import "react-quill-new/dist/quill.snow.css";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";
import { isBlankHtml, toSavedHtml } from "@/lib/text";

const ReactQuill = dynamic(() => import("react-quill-new"), { ssr: false });

type TEditorDialog = {
  /** The button that opens the dialog. */
  trigger: ReactNode;
  title: string;
  submitLabel: string;
  initialValue?: string;
  allowBlank?: boolean;
  isPending: boolean;
  /** Call `close` once the text is saved; until then the dialog keeps it. */
  onSubmit: (html: string, close: () => void) => void;
};

const EditorDialog = ({
  trigger,
  title,
  submitLabel,
  initialValue = "",
  allowBlank = false,
  isPending,
  onSubmit,
}: TEditorDialog) => {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(initialValue);

  const handleOpenChange = (isOpen: boolean) => {
    if (isOpen) {
      setValue(initialValue);
    }
    setOpen(isOpen);
  };

  const handleSubmit = () => {
    if (!allowBlank && isBlankHtml(value)) {
      toast({ title: "The text can not be empty" });
      return;
    }
    onSubmit(toSavedHtml(value), () => setOpen(false));
  };

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>
      <AlertDialogContent aria-describedby={undefined}>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
        </AlertDialogHeader>
        <div className="overflow-auto text-sm text-muted-foreground">
          <ReactQuill value={value} onChange={setValue} />
          <Button
            onClick={handleSubmit}
            disabled={isPending}
            size="lg"
            className="bg-primary font-bold mt-5"
          >
            {submitLabel}
          </Button>
        </div>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default EditorDialog;
