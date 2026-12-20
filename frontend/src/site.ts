// Site-wide details. Anything marked TODO needs the owner's real details before
// launch; empty values are simply left off the site until they're filled in.
// Tagline, email, phone and location are from Veyro's Facebook page (Intro section).
export const site = {
  name: 'Veyro',
  tagline: 'Elevate your everyday style',
  // Live domain without a trailing slash, e.g. https://veyro.lk.
  // Canonical URLs and absolute image URLs are only added once this is set.
  // TODO: owner to confirm the domain
  url: '',
  email: 'veyro063@gmail.com',
  // Shown as written, e.g. +94 77 123 4567
  phone: '+94 78 706 6449',
  // Digits only with country code, e.g. 94771234567.
  // TODO: owner to confirm whether the phone number takes WhatsApp messages
  whatsapp: '',
  // The town only: the Facebook page gives no street address
  address: 'Hettipola, Kurunegala',
  // e.g. 'Mon–Sat, 10 am – 7 pm'
  hours: '',
  // TODO: full profile URLs, e.g. https://instagram.com/veyro
  social: {
    instagram: '',
    facebook: 'https://www.facebook.com/people/VEYRO/61593999427983/',
    tiktok: '',
  },
}

export const navLinks = [
  { to: '/shop?gender=Men', label: 'Men' },
  { to: '/shop?gender=Women', label: 'Women' },
  { to: '/shop?gender=Kids', label: 'Kids' },
  { to: '/shop?sort=newest', label: 'New Arrivals' },
  { to: '/shop', label: 'Shop All' },
]

export const helpLinks = [
  { to: '/delivery-returns', label: 'Delivery & Returns' },
  { to: '/contact', label: 'Contact Us' },
  { to: '/about', label: 'Our Story' },
  { to: '/privacy', label: 'Privacy Policy' },
]
