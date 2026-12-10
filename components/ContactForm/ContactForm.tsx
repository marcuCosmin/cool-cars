"use client"

import { useState } from "react"
import Link from "next/link"

import { Send, Whatsapp } from "react-bootstrap-icons"
import { useForm, type SubmitHandler } from "react-hook-form"

import { validate as isValidEmail } from "email-validator"

import { Loader } from "@/components/Loader"
import { Animated } from "@/components/Animated/Animated"

import { mergeClassNames } from "@/utils/mergeClassNames"

import { whatsAppNumberValue } from "@/globals/globals.const"

import { ContactFormField } from "./ContactFormField"

import { sendContactEmail } from "./ContactForm.utils"

import { contactFormRules } from "./ContactForm.const"

import type { ContactInputs } from "./ContactForm.models"

const rootErrorId = "contact-form-error"

type ContactFormProps = {
  title: string
  description?: string
  containerClassName?: string
}

export const ContactForm = ({
  title,
  description,
  containerClassName,
}: ContactFormProps) => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
    reset,
  } = useForm<ContactInputs>({ defaultValues: { website: "" } })

  const [successMessage, setSuccessMessage] = useState<string>()

  const formClassName = mergeClassNames(
    `relative flex flex-col gap-5 w-full max-w-md md:max-w-xl ${containerClassName}`
  )
  const footerButtonsClassName =
    "flex items-center justify-center text-sm md:text-base bg-primary gap-2.5 px-2.5 md:px-5 hover:text-black hover:bg-white"

  const clearSuccessMessage = () => setSuccessMessage("")

  const onSubmit: SubmitHandler<ContactInputs> = async values => {
    try {
      const { isSuccess, message } = await sendContactEmail(values)

      if (!isSuccess) {
        setError("root", { type: "server", message })
        return
      }

      reset()
      setSuccessMessage(message)
    } catch {
      // Network failure or a reply that didn't come from our route (e.g. an
      // nginx error page): don't show the technical error to the visitor.
      setError("root", {
        type: "server",
        message: "An unexpected error occurred. Please try again later.",
      })
    }
  }

  return (
    <Animated
      as="form"
      aria-labelledby=""
      aria-describedby={rootErrorId}
      className={formClassName}
      onChange={clearSuccessMessage}
      onSubmit={handleSubmit(onSubmit, clearSuccessMessage)}
    >
      <h3 className="mb-5 text-4xl">{title}</h3>

      {description && <p className="mb-5">{description}</p>}

      {isSubmitting && <Loader />}

      <ContactFormField
        {...register("name", { required: true, ...contactFormRules.name })}
        type="text"
        label="Name"
        error={
          errors.name
            ? `Name is required and must be less than ${contactFormRules.name.maxLength} characters`
            : undefined
        }
      />
      <ContactFormField
        {...register("email", {
          validate: isValidEmail,
        })}
        type="text"
        label="Email"
        error={errors.email ? "Invalid email address" : undefined}
      />
      <ContactFormField
        {...register("phone", { required: true, ...contactFormRules.phone })}
        type="number"
        label="Phone number"
        error={errors.phone ? "Invalid phone number" : undefined}
      />
      <ContactFormField
        {...register("carRegNumber", {
          required: true,
          ...contactFormRules.carRegNumber,
        })}
        className="uppercase"
        type="text"
        label="Car Registration Number"
        error={
          errors.carRegNumber ? "Invalid car registration number" : undefined
        }
      />
      <ContactFormField
        {...register("message", {
          required: true,
          ...contactFormRules.message,
        })}
        rows={6}
        type="textarea"
        label="Message"
        placeholder="How can we help you? Feel free to get in touch!"
        error={
          errors.message
            ? `Message is required and must be between ${contactFormRules.message.minLength} and ${contactFormRules.message.maxLength} characters`
            : undefined
        }
      />
      <ContactFormField
        {...register("agreement", { required: true })}
        type="checkbox"
        label="I agree that my data is collected and stored."
        error={errors.agreement ? "This field is required" : undefined}
      />

      {/* Honeypot: off-screen and skipped by keyboard and screen readers, so
          only bots fill it. The server rejects the message if it isn't empty. */}
      <div
        aria-hidden="true"
        className="absolute -left-[9999px]"
      >
        <input
          {...register("website")}
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      {errors.root && (
        <span
          id={rootErrorId}
          className="text-error text-sm"
          aria-live="assertive"
        >
          {errors.root.message}
        </span>
      )}

      {successMessage && (
        <span
          className="text-primary text-sm"
          role="status"
        >
          {successMessage}
        </span>
      )}

      <div className="flex items-center gap-2.5 md:gap-5">
        <button
          className={`${footerButtonsClassName} uppercase w-fit disabled:hover:bg-primary disabled:hover:text-white`}
          disabled={isSubmitting}
        >
          <Send /> Get in Touch
        </button>

        <p>OR</p>

        <Link
          href={`https://wa.me/${whatsAppNumberValue.replace("+", "")}`}
          className={`${footerButtonsClassName} py-3 `}
        >
          <Whatsapp />
          WhatsApp
        </Link>
      </div>
    </Animated>
  )
}
