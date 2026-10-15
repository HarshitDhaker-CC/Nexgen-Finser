/**
 * Nexgen Finser — Shared compliance & business constants
 *
 * ⚠️  TODO: Insert real AMFI ARN number here before going live.
 *     Replace the placeholder string below with the actual ARN assigned
 *     to Nexgen Finser by AMFI (e.g. "ARN-123456").
 *     Do NOT publish with ARN-XXXXXX on a live site.
 */
export const AMFI_ARN = 'ARN-351221';

/**
 * Mandatory tagline per AMFI circular on MFD nomenclature
 * (pursuant to SEBI Investment Advisers Regulations, 2013).
 * Must appear alongside the entity name in a legible font of
 * at least 12pt / 12px in all forms of public communication.
 */
export const AMFI_TAGLINE = 'AMFI-registered Mutual Fund Distributor';

/**
 * ⚠️  TODO: Verify and insert actual production contact details before launch:
 */
export const BUSINESS_PHONE = '+91-90797-75779';
export const BUSINESS_PHONE_RAW = '919079775779';
export const BUSINESS_EMAIL = 'nexgenfinser@gmail.com';
export const BUSINESS_ADDRESS = {
  street: 'Opp Gordhanpura Mataji Mandir Gate, Below SS Fitness Point',
  city: 'Ramganj Mandi, Kota',
  state: 'Rajasthan',
  postalCode: '326519',
  country: 'IN',
  full: 'Opp Gordhanpura Mataji Mandir Gate, Below SS Fitness Point, Ramganj Mandi, Kota, Rajasthan, India - 326519',
};

export const WHATSAPP_URL = `https://wa.me/${BUSINESS_PHONE_RAW}?text=${encodeURIComponent('Hello Nexgen Finser, I would like to know more about your mutual fund services.')}`;

