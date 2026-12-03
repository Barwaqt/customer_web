export type PolicyKey = 'privacy' | 'returns' | 'terms' | 'shipping' | 'warranty' | 'disputes';

export type PolicySection = {heading: string; body?: string[]; list?: string[]};

export type PolicyDoc = {
  title: string;
  eyebrow: string;
  summary: string;
  updated: string;
  sections: PolicySection[];
};

export const policyOrder: PolicyKey[] = ['privacy', 'returns', 'terms', 'shipping', 'warranty', 'disputes'];

export const policyLabels: Record<PolicyKey, string> = {
  privacy: 'Privacy Policy',
  returns: 'Return & Refund Policy',
  terms: 'Terms & Conditions',
  shipping: 'Shipping & Delivery',
  warranty: 'Warranty Claims',
  disputes: 'Dispute Resolution',
};

const updated = '2 December 2026';
const SUPPORT = 'support@barwaqt.com';

export const policies: Record<PolicyKey, PolicyDoc> = {
  privacy: {
    title: 'Privacy Policy',
    eyebrow: 'Your data, explained',
    summary:
      'This policy explains what information Barwaqt collects when you browse, order and sell on the marketplace, why we collect it, and the choices you have.',
    updated,
    sections: [
      {
        heading: '1. Information we collect',
        body: ['We collect the information you give us and the information generated when you use the marketplace.'],
        list: [
          'Account details: name, email address, phone number and password (stored in hashed form).',
          'Delivery details: recipient name, phone number, street address, city, area and any delivery instructions.',
          'Order details: products, quantities, prices, vendors, delivery method, coupons and order status.',
          'Payment details: the payment method you choose and confirmation references. Card numbers and wallet PINs are handled by the payment provider, not stored by Barwaqt.',
          'Location data: the address or map pin you select for delivery, or a search term you enter to find your area.',
          'Usage data: pages viewed, searches, device type, browser and approximate region, used to keep the service secure and improve it.',
          'Content you submit: reviews, ratings, questions, wishlist items, support messages and vendor correspondence.',
        ],
      },
      {
        heading: '2. How we use your information',
        body: ['We use your information to run the marketplace and to meet our legal obligations.'],
        list: [
          'Create and secure your account, and verify your email or phone number.',
          'Process, pack, deliver and track your orders, including sharing the delivery details a vendor needs to fulfil an item.',
          'Calculate delivery charges, taxes, discounts and totals at checkout.',
          'Provide customer support, handle returns, refunds, warranty claims and disputes.',
          'Detect fraud, abuse and prohibited activity, and keep the marketplace safe.',
          'Send order updates and, if you opt in, offers and product recommendations. You can opt out of marketing at any time.',
          'Understand how the marketplace is used so we can fix problems and improve features.',
        ],
      },
      {
        heading: '3. Cookies and similar technologies',
        body: [
          'We use cookies and local storage to keep you signed in, remember your cart, wishlist and delivery location, and measure how the storefront performs. Essential cookies are required for checkout and account security. You can clear or block cookies in your browser, but some parts of the marketplace, including the cart and sign-in, may stop working.',
        ],
      },
      {
        heading: '4. Sharing your information',
        body: ['We do not sell your personal information. We share it only where it is needed to provide the service.'],
        list: [
          'Vendors: the name, phone number, delivery address and order contents needed to fulfil and deliver your order.',
          'Delivery and logistics partners: the details needed to collect and deliver a parcel.',
          'Payment providers: the information needed to authorise, capture and refund a payment.',
          'Service providers: hosting, email, messaging, analytics and support tools that process data on our instructions.',
          'Authorities: where required by law, a valid legal request, or to protect the rights and safety of customers, vendors and Barwaqt.',
        ],
      },
      {
        heading: '5. Data retention',
        body: [
          'We keep account and order records for as long as your account is active and for the period required for accounting, tax, warranty and dispute purposes afterwards. Support conversations, reviews and claim records are kept only as long as needed for those purposes. When information is no longer required, we delete it or remove the details that identify you.',
        ],
      },
      {
        heading: '6. Security',
        body: [
          'We use encryption in transit, hashed passwords, access controls and monitoring to protect your information. No online service is completely secure, so please use a unique password and tell us immediately if you suspect unauthorised access to your account.',
        ],
      },
      {
        heading: '7. Your rights',
        body: ['Subject to applicable law, you can ask us to:'],
        list: [
          'Show you the personal information we hold about you.',
          'Correct information that is inaccurate or incomplete.',
          'Delete your account and the information we are not required to keep.',
          'Withdraw consent for marketing messages or optional cookies.',
          'Object to or restrict certain processing.',
        ],
      },
      {
        heading: '8. Children',
        body: [
          'The marketplace is not intended for children under 18. We do not knowingly collect personal information from children. If you believe a child has created an account, contact us and we will remove it.',
        ],
      },
      {
        heading: '9. Changes to this policy',
        body: [
          'We may update this policy as the marketplace changes or the law requires. The revised version is published on this page with a new date, and material changes will be communicated through the marketplace or by email where appropriate.',
        ],
      },
      {
        heading: '10. Contact us',
        body: [
          `Questions about this policy or your data can be sent to ${SUPPORT}. We aim to respond within 7 business days. You may also contact your local consumer protection authority if you are not satisfied with our response.`,
        ],
      },
    ],
  },

  returns: {
    title: 'Return & Refund Policy',
    eyebrow: 'Returns made simple',
    summary:
      'Most items can be returned within the window shown on the product page. This policy explains what qualifies, how to start a return, and when your refund is issued.',
    updated,
    sections: [
      {
        heading: '1. Return windows',
        body: ['The return window starts from the day your order is delivered.'],
        list: [
          'Standard products: 7 days, unless the product page or the vendor states a different window.',
          'Groceries, fresh food and other perishables: 48 hours, and only for items that arrive damaged, spoiled, expired or incorrect.',
          'Damaged, defective or wrong item: report it within 48 hours of delivery with photos of the item and packaging.',
          'Items sold with a warranty: warranty claims follow the Warranty Claims policy instead of a standard return.',
        ],
      },
      {
        heading: '2. Condition of returned items',
        body: ['To be accepted, a return must be in resale condition.'],
        list: [
          'Unused and undamaged, with all tags, seals, accessories and manuals.',
          'In the original packaging where the packaging is part of the product.',
          'Accompanied by the order number and, where issued, the invoice.',
          'Not altered, installed, washed or assembled beyond what is needed to inspect the item.',
        ],
      },
      {
        heading: '3. Items that cannot be returned',
        body: ['Some items are excluded for hygiene, safety or legal reasons.'],
        list: [
          'Perishable food, fresh produce, dairy, meat and baked goods (unless damaged, spoiled or incorrect).',
          'Opened personal care, beauty, cosmetics, grooming and hygiene products.',
          'Innerwear, swimwear, socks and pierced jewellery.',
          'Customised, personalised, altered or made-to-order items.',
          'Digital products, gift cards, vouchers and top-ups once delivered or redeemed.',
          'Hazardous materials, flammable liquids and items that cannot be shipped back safely.',
          'Items marked non-returnable or final sale on the product page.',
        ],
      },
      {
        heading: '4. How to start a return',
        body: ['You can request a return from your account or by contacting support.'],
        list: [
          `Open your order history and choose the order and item you want to return, then submit a return request with a reason and photos if the item is damaged or incorrect.`,
          `Alternatively, email ${SUPPORT} with your order number, the item and the reason.`,
          'We review the request, usually within 2 business days, and confirm whether a pickup or a drop-off at the vendor is available.',
          'Keep the item packed and ready for collection. Bring the invoice or order confirmation if it was provided.',
        ],
      },
      {
        heading: '5. Refunds',
        body: ['Refunds are issued after the returned item is received and inspected.'],
        list: [
          'Card and wallet payments are refunded to the original payment method. This usually takes 5 to 10 business days after approval, depending on your bank or wallet provider.',
          'Cash-on-delivery orders are refunded by bank transfer or mobile wallet to details you provide. We will never ask for your PIN or one-time password.',
          'Original delivery charges are refunded only when the whole order is returned because it was damaged, defective or incorrect.',
          'Partial returns refund only the returned items and any discount that was tied to them.',
          'If a refund is not approved, we will explain why and return the item to you where possible.',
        ],
      },
      {
        heading: '6. Replacements and exchanges',
        body: [
          'Where the same item is available, you can choose a replacement instead of a refund. Replacements are shipped after the original item is collected and inspected. If the replacement is out of stock, the return is completed as a refund.',
        ],
      },
      {
        heading: '7. Vendor-specific policies',
        body: [
          'Barwaqt is a marketplace, so some vendors set stricter return conditions for their products. The product page and the order confirmation show any vendor-specific terms. Where those terms conflict with this policy, the terms shown at the time of purchase apply.',
        ],
      },
      {
        heading: '8. Contact',
        body: [
          `For help with a return or refund, email ${SUPPORT} with your order number. Include photos and a short description if the item arrived damaged or incorrect.`,
        ],
      },
    ],
  },

  terms: {
    title: 'Terms & Conditions',
    eyebrow: 'Using Barwaqt',
    summary:
      'These terms govern your use of the Barwaqt marketplace, your account, and purchases made from vendors on the platform.',
    updated,
    sections: [
      {
        heading: '1. Acceptance of these terms',
        body: [
          'By creating an account, browsing or placing an order on Barwaqt, you agree to these terms, our Privacy Policy, and the policies linked from the footer. If you do not agree, please do not use the marketplace.',
        ],
      },
      {
        heading: '2. Accounts',
        body: ['You are responsible for the activity on your account.'],
        list: [
          'Provide accurate, current information and keep it up to date.',
          'Keep your password confidential and tell us promptly about unauthorised use.',
          'You must be at least 18 years old, or use the marketplace with the consent of a parent or guardian.',
          'We may suspend or close accounts that are used for fraud, abuse, or repeated policy violations.',
        ],
      },
      {
        heading: '3. Barwaqt is a marketplace',
        body: [
          'Barwaqt connects customers with independent vendors. The sale of a product is between you and the vendor. Vendors are responsible for the accuracy of their listings, stock, pricing, product safety, and the warranties they offer. Barwaqt provides the platform, payment flow, delivery coordination and customer support, and may step in to resolve disputes as described in our Dispute Resolution policy.',
        ],
      },
      {
        heading: '4. Products and pricing',
        body: [
          'We work to keep listings accurate, but images, descriptions and stock can change. Prices, discounts and delivery charges are shown at checkout and may change before you place an order. If an obvious pricing or listing error occurs, we may cancel the affected order and refund any amount paid. Product colours and packaging may differ slightly from the images shown.',
        ],
      },
      {
        heading: '5. Orders',
        body: [
          'Your order is an offer to buy. It is accepted when the vendor confirms it or when it is marked as confirmed in your account. We may cancel an order if the item is unavailable, the delivery address is outside the service area, payment is not authorised, or we suspect fraud. You will be notified and any amount paid will be refunded.',
        ],
      },
      {
        heading: '6. Payments',
        body: [
          'You can pay by card, mobile wallet or cash on delivery where available. Payment processing is handled by licensed providers. Cash-on-delivery orders must be paid in full at the time of delivery. You are responsible for any charges your bank or wallet provider applies.',
        ],
      },
      {
        heading: '7. Delivery',
        body: [
          'Delivery estimates, charges and available areas are shown at checkout. Timelines are estimates and can be affected by weather, traffic, public holidays and vendor processing. Please review the Shipping & Delivery policy for details. Risk in the goods passes to you on delivery.',
        ],
      },
      {
        heading: '8. Returns and refunds',
        body: [
          'Returns and refunds are governed by the Return & Refund Policy, warranty claims by the Warranty Claims policy, and disagreements by the Dispute Resolution policy. Please read those policies before ordering.',
        ],
      },
      {
        heading: '9. Acceptable use',
        body: ['You agree not to:'],
        list: [
          'Use the marketplace for unlawful, fraudulent or harmful activity.',
          'Interfere with the platform, attempt to access other accounts, or bypass security or payment controls.',
          'Post false reviews, spam, abusive content, or content that infringes another person’s rights.',
          'Resell products in a way that misrepresents their origin or condition.',
          'Scrape, copy or commercially exploit the marketplace without written permission.',
        ],
      },
      {
        heading: '10. Reviews and user content',
        body: [
          'When you submit a review, question or other content, you confirm it is your own honest experience and grant Barwaqt a non-exclusive licence to display and moderate it. We may remove content that is unlawful, misleading, abusive or unrelated to a genuine purchase.',
        ],
      },
      {
        heading: '11. Intellectual property',
        body: [
          'The Barwaqt name, logo, storefront design and platform code are owned by Barwaqt or its licensors. Vendor names, logos and product images belong to their respective owners and are used with permission. You may not use them without consent.',
        ],
      },
      {
        heading: '12. Limitation of liability',
        body: [
          'To the extent permitted by law, Barwaqt is not liable for indirect or consequential loss, loss of profit, or loss arising from a vendor’s product or conduct. Nothing in these terms limits rights you have under applicable consumer protection law, including your rights where a product is faulty, not as described, or not delivered.',
        ],
      },
      {
        heading: '13. Governing law',
        body: [
          'These terms are governed by the laws of the Islamic Republic of Pakistan. Disputes will first be handled through our Dispute Resolution process, and then by the competent courts of Pakistan.',
        ],
      },
      {
        heading: '14. Changes and contact',
        body: [
          `We may update these terms from time to time. The current version is always published on this page. Questions can be sent to ${SUPPORT}.`,
        ],
      },
    ],
  },

  shipping: {
    title: 'Shipping & Delivery',
    eyebrow: 'Getting your order to you',
    summary:
      'Delivery areas, charges and timelines for orders placed on Barwaqt, and what to do if something goes wrong.',
    updated,
    sections: [
      {
        heading: '1. Delivery areas',
        body: [
          'We deliver across Pakistan where a vendor and a delivery partner serve your address. Enter your delivery location at checkout to see whether your area is covered and which delivery options are available. Some large, fragile or restricted items may not be deliverable to every address.',
        ],
      },
      {
        heading: '2. Delivery charges',
        body: [
          'Delivery charges are calculated at checkout based on the vendor, your delivery zone, the size and weight of the items, and the delivery speed you choose. Charges are shown before you confirm payment. Any free-delivery promotion is applied automatically when its conditions are met.',
        ],
      },
      {
        heading: '3. Delivery timelines',
        body: ['Timelines are estimates and start after the vendor confirms your order.'],
        list: [
          'Same-day or next-day delivery where the vendor and your area support it.',
          '1 to 3 business days in major cities.',
          '2 to 7 business days elsewhere in Pakistan.',
          'Items from different vendors may arrive separately, even if ordered together.',
          'Orders placed on public holidays are processed on the next business day.',
        ],
      },
      {
        heading: '4. Tracking your order',
        body: [
          'You can follow each order from your account under your order history. You will also receive updates by email or SMS at confirmation, dispatch and delivery. If tracking has not updated for more than 48 hours, contact us with your order number.',
        ],
      },
      {
        heading: '5. Failed deliveries and address changes',
        body: [
          'Please make sure someone can receive the order at the address and phone number provided. If delivery fails because nobody is available or the address is incorrect, the parcel may be returned to the vendor. A re-delivery charge may apply. Contact support as early as possible if you need to change an address; changes are not possible once the order is out for delivery.',
        ],
      },
      {
        heading: '6. Delays',
        body: [
          'Weather, traffic, strikes, public holidays, security restrictions and high order volumes can delay delivery. Where a delay is significant, we will contact you with an updated estimate and you may cancel an order that has not been dispatched.',
        ],
      },
      {
        heading: '7. Damaged, missing or incorrect items',
        body: [
          'Check your parcel when it arrives. Report damaged, missing or incorrect items within 48 hours of delivery with photos of the item and packaging, and keep the original packaging until the issue is resolved. Approved cases are resolved by replacement or refund under the Return & Refund Policy.',
        ],
      },
      {
        heading: '8. Contact',
        body: [`For delivery questions, email ${SUPPORT} with your order number and delivery address.`],
      },
    ],
  },

  warranty: {
    title: 'Warranty Claims',
    eyebrow: 'Covered when it matters',
    summary:
      'How manufacturer and vendor warranties work on Barwaqt, what is covered, and how to submit a claim.',
    updated,
    sections: [
      {
        heading: '1. Warranty coverage',
        body: [
          'Warranty terms are set by the manufacturer or the vendor and are shown on the product page or in the documents included with the item. Barwaqt does not add its own warranty and cannot extend a manufacturer’s warranty. Keep your invoice and any warranty card or serial number.',
        ],
      },
      {
        heading: '2. What is usually covered',
        body: ['Coverage depends on the product, but commonly includes:'],
        list: [
          'Manufacturing defects that appear during normal use within the warranty period.',
          'Hardware faults in electronics, appliances and accessories.',
          'Faults present at delivery that were not caused by misuse.',
        ],
      },
      {
        heading: '3. What is usually not covered',
        list: [
          'Damage from accidents, drops, liquid, power surges or improper installation.',
          'Normal wear and tear, consumable parts and cosmetic damage.',
          'Unauthorised repairs, modifications or use outside the product’s instructions.',
          'Products with a removed, altered or unreadable serial number.',
          'Damage during delivery that was not reported within 48 hours.',
        ],
      },
      {
        heading: '4. How to submit a claim',
        body: ['Submit a claim from your account or by contacting support.'],
        list: [
          'Send your order number, product name, serial number if applicable, a description of the fault, and photos or a short video.',
          'Include a copy of the invoice or warranty card.',
          'We will confirm the applicable warranty and arrange inspection by the vendor or an authorised service centre.',
          'Do not attempt repairs yourself before the claim is assessed, as this may void the warranty.',
        ],
      },
      {
        heading: '5. Outcomes and timelines',
        body: [
          'After inspection, the vendor or service centre will repair, replace, or refund the item according to the warranty terms. Most inspections are completed within 7 to 14 business days, though spare-part availability can extend this. We will keep you updated and tell you if the claim is rejected and why.',
        ],
      },
      {
        heading: '6. Contact',
        body: [`For warranty help, email ${SUPPORT} with your order number and a description of the fault.`],
      },
    ],
  },

  disputes: {
    title: 'Dispute Resolution',
    eyebrow: 'Fair outcomes',
    summary:
      'What to do if an order, return, refund or warranty claim does not go as expected, and how Barwaqt reviews disputes.',
    updated,
    sections: [
      {
        heading: '1. Talk to the vendor first',
        body: [
          'Many issues are resolved fastest by the vendor. Open the order in your account and contact the vendor with your order number, a clear description of the problem, and photos where relevant. Keep the conversation in the order messages so there is a record.',
        ],
      },
      {
        heading: '2. Escalate to Barwaqt',
        body: [`If the vendor cannot resolve it, contact ${SUPPORT} within 14 days of delivery, or within 7 days of a return or refund decision. Include:`],
        list: [
          'Your order number and the item concerned.',
          'A summary of the issue and what outcome you are asking for.',
          'Evidence such as photos, videos, invoices and the vendor conversation.',
          'Any return, refund or warranty reference already issued.',
        ],
      },
      {
        heading: '3. How we review a dispute',
        body: [
          'We acknowledge disputes within 2 business days and aim to complete a review within 7 business days. We may ask you and the vendor for more information, and we may inspect the item or ask for it to be returned before deciding. Vendors are expected to cooperate; failure to do so can affect their standing on the marketplace.',
        ],
      },
      {
        heading: '4. Possible outcomes',
        list: [
          'A replacement or repair where the item is faulty or not as described.',
          'A full or partial refund, returned to your original payment method or by bank or wallet transfer for cash-on-delivery orders.',
          'A return and refund where the vendor cannot resolve the issue.',
          'No action where the evidence shows the item was as described and the issue falls outside the return or warranty policy.',
        ],
      },
      {
        heading: '5. Payment disputes and chargebacks',
        body: [
          'Please raise the issue with us before contacting your bank or card issuer. A chargeback can pause our review while the payment provider investigates. We will cooperate with that process and provide order and delivery records. Deliberately false claims may lead to account suspension.',
        ],
      },
      {
        heading: '6. Your legal rights',
        body: [
          'This process is intended to resolve issues quickly and does not limit your rights under Pakistan’s consumer protection laws. If you remain unsatisfied, you may contact the relevant consumer protection authority or seek legal advice.',
        ],
      },
      {
        heading: '7. Contact',
        body: [`Send dispute details to ${SUPPORT} with your order number in the subject line.`],
      },
    ],
  },
};
