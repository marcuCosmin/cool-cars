# Presentation website for [Cool Cars South Coast Ltd](https://cool-cars.co.uk/)

**Live URL: https://cool-cars.co.uk/**

## Tech stack:
- Next.js
- React
- Typescript
- TailwindCSS

## Setup:
- **Clone the repo:**\
    &nbsp;git clone https://github.com/marcuCosmin/cool-cars.git

- **Create env files:**\
    &nbsp;.env.development\
    &nbsp;.env.production (in case you want to preview the production build)

- **Populate the env files with the following env vars:**\
    &nbsp;RESEND_API_KEY (The Resend API key used to send the contact form emails)\
    &nbsp;CONTACT_FORM_RECIPIENT (The email address the contact form messages are sent to)\

- **Install dependencies:**\
    &nbsp;npm i
    
- **Run project:**\
    &nbsp;npm run dev (dev build uses .env.developement)\
    &nbsp;npm run start (production build uses .env.production)
