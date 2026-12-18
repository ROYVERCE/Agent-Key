export interface ContactInput { name: string; email: string; message: string; consent: boolean; website: string }
export type ContactErrors = Partial<Record<"name" | "email" | "message" | "consent", string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Pure validation (unit tested). `website` is a honeypot: humans never see or fill it. */
export function validateContact(v: ContactInput): { ok: boolean; errors: ContactErrors; spam: boolean } {
  const errors: ContactErrors = {};
  const name = v.name.trim(), email = v.email.trim(), message = v.message.trim();
  if (name.length < 1) errors.name = "Enter your name.";
  else if (name.length > 100) errors.name = "Use 100 characters or fewer.";
  if (!EMAIL.test(email) || email.length > 254) errors.email = "Enter a valid email address, for example name@example.com.";
  if (message.length < 10) errors.message = "Write at least 10 characters so we can help.";
  else if (message.length > 2000) errors.message = "Use 2,000 characters or fewer.";
  if (!v.consent) errors.consent = "Please confirm that we may use your details to reply.";
  return { ok: Object.keys(errors).length === 0, errors, spam: v.website.trim().length > 0 };
}
