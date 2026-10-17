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

/**
 * Nexgen Finser — Official Social Media Profile Links
 *
 * ⚠️  OFFICIAL PROFILE URL VERIFICATION STATUS:
 *     Currently, official company profile URLs are pending verification from
 *     the business owner. The placeholders below are intentionally empty strings ("").
 *
 * HOW TO CONFIGURE:
 *     Replace empty strings with verified direct URLs to the official profiles:
 *     - youtube: "https://www.youtube.com/@NexgenFinser"
 *     - linkedin: "https://www.linkedin.com/company/nexgen-finser"
 *     - instagram: "https://www.instagram.com/nexgenfinser"
 *     - facebook: "https://www.facebook.com/nexgenfinser"
 *
 * When an entry is empty, the SocialMediaButtons component gracefully renders
 * an accessible placeholder state (with "coming soon / pending verification" badge)
 * rather than navigating to an unverified or dead link.
 */
export const SOCIAL_LINKS = {
  youtube: "",
  linkedin: "",
  instagram: "",
  facebook: "",
};

