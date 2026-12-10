import { validate as isValidEmail } from "email-validator"

import { contactFormRules } from "@/components/ContactForm/ContactForm.const"

import type {
  ContactInputs,
  ContactResponse,
} from "@/components/ContactForm/ContactForm.models"

import { contactErrors, type ContactErrorKey } from "./contact.const"

// key selects the response sent to the browser; logMessage (when given) is
// written to the server log and never sent to the browser.
export class ContactError extends Error {
  key: ContactErrorKey
  isLogged: boolean

  constructor(key: ContactErrorKey, logMessage?: string) {
    super(logMessage ?? key)

    this.name = "ContactError"
    this.key = key
    this.isLogged = logMessage !== undefined
  }
}

type RateWindow = {
  count: number
  resetAt: number
}

// Process-local: each PM2 instance keeps its own counters.
const rateWindows = new Map<string, RateWindow>()

export const getResponseError = (error: unknown) => {
  const isContactError = error instanceof ContactError

  if (!isContactError || error.isLogged) {
    console.error("[contact]", error)
  }

  const { status, message } =
    contactErrors[isContactError ? error.key : "sendFailed"]

  return Response.json({ message } satisfies ContactResponse, { status })
}

type RateLimit = {
  max: number
  windowMs: number
}

type AssertNotRateLimitedOptions = {
  key: string
  limit: RateLimit
  logMessage?: string
}

export const assertNotRateLimited = ({
  key,
  limit: { max, windowMs },
  logMessage,
}: AssertNotRateLimitedOptions) => {
  const now = Date.now()

  for (const [windowKey, window] of rateWindows) {
    if (window.resetAt <= now) {
      rateWindows.delete(windowKey)
    }
  }

  const window = rateWindows.get(key) ?? { count: 0, resetAt: now + windowMs }

  window.count += 1
  rateWindows.set(key, window)

  if (window.count > max) {
    throw new ContactError("tooManyRequests", logMessage)
  }
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value)

type ContactPayload = Pick<
  ContactInputs,
  "name" | "email" | "phone" | "carRegNumber" | "message"
>

export const parseContactPayload = (body: unknown): ContactPayload => {
  if (!isRecord(body)) {
    throw new ContactError("invalidData")
  }

  const { name, email, phone, carRegNumber, message, agreement, website } = body

  const isNameValid =
    typeof name === "string" &&
    name.length > 0 &&
    name.length <= contactFormRules.name.maxLength

  const isEmailValid = typeof email === "string" && isValidEmail(email)

  const isPhoneValid =
    typeof phone === "string" && contactFormRules.phone.pattern.test(phone)

  const isCarRegNumberValid =
    typeof carRegNumber === "string" &&
    contactFormRules.carRegNumber.pattern.test(carRegNumber)

  const isMessageValid =
    typeof message === "string" &&
    message.length >= contactFormRules.message.minLength &&
    message.length <= contactFormRules.message.maxLength

  const isAgreementAccepted = agreement === true

  // website is a hidden honeypot input: people leave it empty, bots fill it.
  const isHoneypotEmpty = website === ""

  if (
    !isNameValid ||
    !isEmailValid ||
    !isPhoneValid ||
    !isCarRegNumberValid ||
    !isMessageValid ||
    !isAgreementAccepted ||
    !isHoneypotEmpty
  ) {
    throw new ContactError("invalidData")
  }

  return { name, email, phone, carRegNumber, message }
}

export const sendContactEmail = async ({
  name,
  email,
  phone,
  carRegNumber,
  message,
}: ContactPayload) => {
  const apiKey = process.env.RESEND_API_KEY
  const recipient = process.env.CONTACT_FORM_RECIPIENT

  if (!apiKey || !recipient) {
    throw new ContactError(
      "sendFailed",
      "RESEND_API_KEY or CONTACT_FORM_RECIPIENT is not set"
    )
  }

  const text = [
    "You have received a new contact message from cool-cars.co.uk",
    "",
    `Name: ${name}`,
    `Email: ${email}`,
    `Phone: ${phone}`,
    `Car Registration Number: ${carRegNumber.toUpperCase()}`,
    "",
    "Message:",
    message,
  ].join("\n")

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "User-Agent": "cool-cars-website",
    },
    body: JSON.stringify({
      from: "Cool Cars <noreply@cool-cars.co.uk>",
      to: recipient,
      subject: "Cool Cars Contact Form Submission",
      text: text,
      reply_to: email,
    }),
    signal: AbortSignal.timeout(10 * 1000),
  })

  if (!response.ok) {
    throw new ContactError(
      "sendFailed",
      `Resend responded with ${response.status}: ${await response.text()}`
    )
  }
}
