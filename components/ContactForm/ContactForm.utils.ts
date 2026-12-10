import type { ContactInputs, ContactResponse } from "./ContactForm.models"

export const sendContactEmail = async (values: ContactInputs) => {
  const response = await fetch("/api/contact", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(values),
  })

  const { message }: ContactResponse = await response.json()

  return { isSuccess: response.ok, message }
}
