import { z } from "zod";

/** Only for passwords that are being set: older accounts have shorter ones. */
export const newPasswordSchema = z.string().min(8, "Must be at least 8 characters");

/** For the password an account already has. */
export const currentPasswordSchema = z.string().min(1, "Enter your password");
