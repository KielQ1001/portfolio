const EMAIL = 'klquinn12@gmail.com'

export const contactData = {
  heading: 'Email me',
  email: EMAIL,
  gmailUrl: `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(EMAIL)}`,
  outlookUrl: `https://outlook.live.com/mail/0/deeplink/compose?to=${encodeURIComponent(EMAIL)}`,
  mailtoUrl: `mailto:${EMAIL}`,
}
