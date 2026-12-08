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
 * Mandatory standard risk warning mandated by SEBI
 */
export const MF_STANDARD_WARNING =
  'Mutual Fund investments are subject to market risks, read all scheme related documents carefully.';

/**
 * Statutory Dispute Resolution & Grievance Redressal Portals
 */
export const SEBI_SCORES_URL = 'https://scores.sebi.gov.in';
export const SMART_ODR_URL = 'https://smartodr.in';
export const AMFI_OFFICIAL_URL = 'https://www.amfiindia.com';
export const SEBI_OFFICIAL_URL = 'https://www.sebi.gov.in';

/**
 * Business contact details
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

export const GOOGLE_MAPS_EMBED_URL =
  'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d216.9143158970775!2d75.9529740092475!3d24.642523608676893!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x39656d7218563921%3A0xbd0b45bca880e6d0!2snexgenfinser!5e1!3m2!1sen!2sin!4v1796493583373!5m2!1sen!2sin';

/**
 * Nexgen Finser — Official Social Media Profile Links
 *
 * LinkedIn, Instagram, and Facebook are configured with verified official URLs.
 * YouTube remains empty until an official channel URL is provided.
 *
 * When all entries are empty, the SocialMediaButtons component renders
 * accessible placeholder buttons. Once one or more links are configured,
 * only configured profiles are displayed.
 */
export const SOCIAL_LINKS = {
  youtube: "",
  linkedin: "https://www.linkedin.com/in/nexgen-finser-3894343a5/",
  instagram: "https://www.instagram.com/nexgenfinser?lqvp=MXE4M2UxOHB0OWNxOQ==",
  facebook: "https://www.facebook.com/share/1LB4wjpPYq/",
};

