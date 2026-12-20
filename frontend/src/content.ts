// Website copy. Edit freely: none of it is shop data (products, prices, delivery
// charges and pickup points come from the Desk). Lines marked TODO are wording
// the owner hasn't confirmed yet; check them before launch.

// Optional hero photo: upload it in the Desk (File manager, public) and set its
// URL here, e.g. '/files/veyro-hero.webp'. Without one the hero is typographic.
export const hero = {
  eyebrow: 'New season',
  title: 'Made to move.',
  text: 'Considered footwear designed in Sri Lanka, made for city streets, long days and everything in between.',
  primary: { label: 'Shop new arrivals', to: '/shop?sort=newest' },
  secondary: { label: 'Shop all', to: '/shop' },
  image: '' as string,
  imageAlt: 'Veyro shoes',
}

export const announcements = [
  'Island-wide delivery',
  'Pay in 3 with Koko or Mintpay',
  'Free store pickup',
]

// Feature tiles under the hero. TODO: owner to confirm the exchange window
export const usps = [
  { icon: 'truck', title: 'Island-wide delivery', text: 'Courier delivery to every district, or collect from our store for free.' },
  { icon: 'card', title: 'Pay in 3, interest free', text: 'Split your order into three instalments with Koko or Mintpay.' },
  { icon: 'refresh', title: 'Easy exchanges', text: 'Wrong size? Easy exchanges within 7 days on unworn pairs.' },
  { icon: 'ruler', title: 'Find your fit', text: 'Every style has a size chart in EU, UK, US and centimetres.' },
] as const

export const brandStory = {
  eyebrow: 'Our story',
  title: 'One brand. Every pair our own.',
  // TODO: owner to replace with the real brand story
  paragraphs: [
    'Veyro is a Sri Lankan footwear brand. We design every pair ourselves, so we can focus on what matters: comfort that lasts all day, materials that age well and shapes that go with everything.',
    'No middlemen and no other labels. Just Veyro, from our studio to your door.',
  ],
  cta: { label: 'Read our story', to: '/about' },
}

export const about = {
  title: 'Our story',
  intro: 'Veyro makes footwear for the way people in Sri Lanka actually live: warm days, busy streets and long hours on your feet.',
  // TODO: owner to replace with the real story (founding, workshop, materials)
  sections: [
    {
      title: 'Designed by us',
      text: 'Every Veyro style starts in our own studio. We sell only our own shoes, which means we answer for every stitch.',
    },
    {
      title: 'Built for comfort',
      text: 'Cushioned footbeds, breathable linings and soles chosen for grip and wear, so a pair feels as good in the evening as it did in the morning.',
    },
    {
      title: 'Made to last',
      text: 'We would rather you bought one great pair than three average ones. Look after them and they will look after you.',
    },
  ],
}

// Delivery & returns page. Delivery charges, times and pickup points are shown
// live from the Desk (Delivery Zone, Pickup Location); only the wording is here.
export const deliveryReturns = {
  intro: 'We deliver island-wide by courier, or you can collect your order from our store at no charge.',
  delivery: [
    'Orders are packed and handed to our courier once payment is confirmed.',
    'Delivery charges and estimated times depend on your district and are shown at checkout before you pay.',
    'You will receive an email when your order is on its way.',
  ],
  pickup: [
    'Choose store pickup at checkout. It is always free.',
    'We will let you know when your order is ready to collect. Please bring your order number.',
  ],
  // TODO: owner to confirm the returns and exchanges policy before launch
  returns: [
    'Easy exchanges within 7 days of delivery or collection on unworn pairs in their original box.',
    'To arrange an exchange, contact us with your order number and the size or style you would like.',
    'Orders paid with Koko or Mintpay are refunded through the same provider, which also cancels any remaining instalments.',
  ],
}

// Privacy page. TODO: owner to review with their own adviser before launch
export const privacy = {
  updated: 'December 2026',
  sections: [
    {
      title: 'What we collect',
      text: 'When you place an order we collect your name, email address, phone number and, for delivery, your address. We use these only to process, deliver and support your order.',
    },
    {
      title: 'Payments',
      text: 'Payments are handled by Koko or Mintpay on their own secure pages. We never see or store your card details.',
    },
    {
      title: 'Analytics',
      text: 'We count page visits and basic shopping steps (such as adding to cart) without cookies and without identifying you. Visits are not tracked if your browser sends a Do Not Track or Global Privacy Control signal.',
    },
    {
      title: 'Your cart',
      text: 'Your cart is saved in your own browser so it is still there when you come back. Clearing your browser data removes it.',
    },
    {
      title: 'Sharing',
      text: 'We share your details only with the payment provider you choose and the courier delivering your order. We never sell your data.',
    },
    {
      title: 'Your rights',
      text: 'You can ask us for a copy of the details we hold about you, or ask us to correct or delete them, using the contact details on our Contact page.',
    },
  ],
}
