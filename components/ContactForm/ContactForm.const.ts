export const contactFormRules = {
  name: { maxLength: 30 },
  phone: { pattern: /^07\d{9}$/ },
  carRegNumber: { pattern: /^[A-Za-z]{2}\d{2}\s?[A-Za-z]{3}$/ },
  message: { minLength: 20, maxLength: 5000 },
}
