export const contactRateLimits = {
  perIp: { max: 3, windowMs: 10 * 60 * 1000 },
  global: { max: 20, windowMs: 60 * 60 * 1000 },
}

export const contactErrors = {
  tooManyRequests: {
    status: 429,
    message: "Too many requests, please try again later.",
  },
  invalidData: {
    status: 400,
    message: "Invalid form data. Please check the fields and try again.",
  },
  sendFailed: {
    status: 500,
    message:
      "We couldn't send your message. Please try again later or contact us on WhatsApp.",
  },
}

export type ContactErrorKey = keyof typeof contactErrors
