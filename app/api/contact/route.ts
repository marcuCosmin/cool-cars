import type { ContactResponse } from "@/components/ContactForm/ContactForm.models"

import { contactRateLimits } from "./contact.const"
import {
  assertNotRateLimited,
  getResponseError,
  parseContactPayload,
  sendContactEmail,
} from "./contact.utils"

export const POST = async (request: Request) => {
  try {
    // nginx sets X-Real-IP; direct access to the app port is blocked by the firewall.
    const ip = request.headers.get("x-real-ip") ?? "unknown"

    assertNotRateLimited({ key: `ip:${ip}`, limit: contactRateLimits.perIp })

    const body: unknown = await request.json()
    const payload = parseContactPayload(body)

    assertNotRateLimited({
      key: "global",
      limit: contactRateLimits.global,
      logMessage: "Global contact form limit reached",
    })

    await sendContactEmail(payload)

    return Response.json({
      message:
        "Thank you, your message has been sent. We'll get back to you as soon as possible.",
    } satisfies ContactResponse)
  } catch (error) {
    return getResponseError(error)
  }
}
