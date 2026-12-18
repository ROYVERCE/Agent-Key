import { describe, expect, it } from "vitest";
import { validateContact, type ContactInput } from "./contact";

const good: ContactInput = { name: "Ann Lee", email: "ann@example.com", message: "Hello, I have a question.", consent: true, website: "" };

describe("contact form validation", () => {
  it("accepts a complete, valid message", () => {
    const r = validateContact(good);
    expect(r.ok).toBe(true); expect(r.spam).toBe(false); expect(r.errors).toEqual({});
  });
  it("requires a name", () => expect(validateContact({ ...good, name: "  " }).errors.name).toBeTruthy());
  it("rejects malformed emails", () => {
    for (const email of ["", "ann", "ann@", "ann@example", "a b@example.com", "@example.com"])
      expect(validateContact({ ...good, email }).errors.email, email).toBeTruthy();
  });
  it("enforces message length 10 to 2000", () => {
    expect(validateContact({ ...good, message: "too short" }).errors.message).toBeTruthy();
    expect(validateContact({ ...good, message: "x".repeat(2001) }).errors.message).toBeTruthy();
    expect(validateContact({ ...good, message: "x".repeat(2000) }).ok).toBe(true);
  });
  it("requires consent", () => expect(validateContact({ ...good, consent: false }).errors.consent).toBeTruthy());
  it("flags the honeypot as spam", () => expect(validateContact({ ...good, website: "http://spam" }).spam).toBe(true));
  it("reports every error at once", () => expect(Object.keys(validateContact({ name: "", email: "", message: "", consent: false, website: "" }).errors)).toHaveLength(4));
});
