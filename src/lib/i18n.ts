import type { BiText, BookingStatus, Locale } from './types';

export const STATUS_LABELS: Record<BookingStatus, BiText> = {
  pending: { en: 'Pending', ml: 'പരിശോധനയിൽ' },
  confirmed: { en: 'Confirmed', ml: 'സ്ഥിരീകരിച്ചു' },
  driver_assigned: { en: 'Driver Assigned', ml: 'ഡ്രൈവർ തയ്യാർ' },
  picked_up: { en: 'Picked Up', ml: 'പിക്കപ്പ് കഴിഞ്ഞു' },
  exploring: { en: 'In Kozhikode', ml: 'കോഴിക്കോട് യാത്രയിൽ' },
  completed: { en: 'Completed', ml: 'പൂർത്തിയായി' },
  cancelled: { en: 'Cancelled', ml: 'റദ്ദാക്കി' },
};

const DICTIONARY = {
  brandName: { en: 'Ullaasam', ml: 'ഉല്ലാസം' },
  brandSub: { en: 'Kozhikode Travel Collective', ml: 'കോഴിക്കോട് ട്രാവൽസ്' },
  navExplore: { en: 'Explore', ml: 'കാണാം' },
  navPlan: { en: 'Plan a Trip', ml: 'യാത്ര പ്ലാൻ' },
  navTrips: { en: 'My Bookings', ml: 'എന്റെ യാത്രകൾ' },
  navAdmin: { en: 'Operator Portal', ml: 'ഓപ്പറേറ്റർ' },
  heroOverline: { en: 'Kozhikode • Malabar Coast', ml: 'കോഴിക്കോട് • മലബാർ' },
  heroTitle: {
    en: 'Kozhikode, the local way.',
    ml: 'കോഴിക്കോട് യാത്ര, മനസ്സറിഞ്ഞ്.',
  },
  heroDesc: {
    en: 'Pickup from any district in Kerala. Choose Bike to 49-seat AC bus, authentic Malabar meals, and verified stays.',
    ml: 'കേരളത്തിലെവിടെ നിന്നും പിക്കപ്പ് & ഡ്രോപ്പ്. ബൈക്ക് മുതൽ 49-സീറ്റ് ബസ് വരെ, രുചികരമായ ഭക്ഷണവും താമസവും.',
  },
  comingFrom: { en: 'Pickup from', ml: 'എവിടെ നിന്ന്' },
  tripProfile: { en: 'Trip type', ml: 'യാത്രാ വിഭാഗം' },
  howManyPax: { en: 'Travelers', ml: 'ആളുകൾ' },
  howManyDays: { en: 'Duration', ml: 'ദിവസം' },
  launchPlanner: { en: 'Build Package', ml: 'പാക്കേജ് നിർമ്മിക്കുക' },
  readyPackages: { en: 'Popular Kozhikode Trips', ml: 'പ്രിയപ്പെട്ട പാക്കേജുകൾ' },
  fleetPreviewTitle: { en: 'Ride Your Way — Bike to Bus', ml: 'ബൈക്ക് മുതൽ ബസ് വരെ' },
  topSpotsTitle: { en: 'Places Around Calicut', ml: 'കോഴിക്കോട്ടെ പ്രധാന ഇടങ്ങൾ' },
  foodHighlightTitle: { en: 'Real Malabar Food & Stays', ml: 'മലബാർ രുചിയും താമസവും' },
  foodHighlightDesc: {
    en: 'Wake up to puttu and kadala, share Kozhikode dum biryani for lunch, and wind down with hot sulaimani by the beach.',
    ml: 'രാവിലെ പുട്ടും കടലയും, ഉച്ചയ്ക്ക് കോഴിക്കോടൻ ദം ബിരിയാണി, വൈകിട്ട് കടൽത്തീരത്ത് സുലൈമാനിയും ഹൽവയും.',
  },
  stepRoute: { en: '1. Pickup & Dates', ml: '1. പിക്കപ്പ് & തീയതി' },
  stepVehicle: { en: '2. Vehicle', ml: '2. വാഹനം' },
  stepFoodStay: { en: '3. Food & Stay', ml: '3. ഭക്ഷണം & താമസം' },
  stepConfirm: { en: '4. Review & Book', ml: '4. ബുക്ക് ചെയ്യുക' },
  pickupAddressLabel: { en: 'Exact Pickup Address / College / Station', ml: 'കൃത്യമായ പിക്കപ്പ് സ്ഥലം' },
  dropAddressLabel: { en: 'Return Drop Address', ml: 'തിരികെ ഇറക്കേണ്ട സ്ഥലം' },
  sameAsPickup: { en: 'Return drop at same pickup point', ml: 'തിരികെ പിക്കപ്പ് സ്ഥലത്ത് തന്നെ ഇറക്കുക' },
  startDateLabel: { en: 'Start Date', ml: 'തീയതി' },
  pickupTimeLabel: { en: 'Pickup Time', ml: 'സമയം' },
  nightsLabel: { en: 'Nights', ml: 'രാത്രി' },
  recommendedBadge: { en: 'Recommended', ml: 'അനുയോജ്യം' },
  unitsLabel: { en: 'Number of Bikes', ml: 'ബൈക്കുകളുടെ എണ്ണം' },
  foodLine: { en: 'Meal Plan', ml: 'ഭക്ഷണ പ്ലാൻ' },
  stayLine: { en: 'Accommodation', ml: 'താമസം' },
  contactDetails: { en: 'Lead Traveler Details', ml: 'യാത്രക്കാരന്റെ വിവരങ്ങൾ' },
  fullName: { en: 'Full Name', ml: 'പേര്' },
  phoneNumber: { en: 'Phone / WhatsApp', ml: 'മൊബൈൽ / വാട്സ്ആപ്പ്' },
  orgName: { en: 'Family / College / Company', ml: 'കുടുംബം / കോളേജ് / കമ്പനി' },
  specialNotes: { en: 'Special notes (diet, senior care, bus mic...)', ml: 'പ്രത്യേക നിർദ്ദേശങ്ങൾ' },
  priceSummary: { en: 'Trip Estimate', ml: 'യാത്രാ നിരക്ക്' },
  pickupDropLine: { en: 'Pickup & Return Drop', ml: 'പിക്കപ്പ് & റിട്ടേൺ ഡ്രോപ്പ്' },
  localTravelLine: { en: 'Local Sightseeing Transport', ml: 'കോഴിക്കോട് യാത്ര' },
  spotsLine: { en: 'Entry Tickets & Add-ons', ml: 'ടിക്കറ്റുകൾ & ആഡ്-ഓൺ' },
  discountLine: { en: 'Group Discount', ml: 'ഗ്രൂപ്പ് ഡിസ്‌കൗണ്ട്' },
  totalPackage: { en: 'Total Package', ml: 'ആകെ തുക' },
  perPerson: { en: 'person', ml: 'ആൾ' },
  confirmBookingBtn: { en: 'Confirm Booking', ml: 'ബുക്കിംഗ് സ്ഥിരീകരിക്കുക' },
  nextStep: { en: 'Next', ml: 'അടുത്തത്' },
  prevStep: { en: 'Back', ml: 'പുറകോട്ട്' },
  tripsTitle: { en: 'My Bookings', ml: 'എന്റെ യാത്രകൾ' },
  searchBookingsPlaceholder: { en: 'Search by Booking ID, Name or Pickup...', ml: 'ബുക്കിംഗ് ഐഡി, പേര് തിരയുക...' },
  pickupOtp: { en: 'Boarding OTP', ml: 'ബോർഡിംഗ് OTP' },
  cancelTrip: { en: 'Cancel Booking', ml: 'റദ്ദാക്കുക' },
  adminTitle: { en: 'Partner & Dispatch Desk', ml: 'ഓപ്പറേറ്റർ ഡെസ്ക്' },
} as const;

export type DictKey = keyof typeof DICTIONARY;

export function translate(key: DictKey, locale: Locale): string {
  return DICTIONARY[key][locale];
}

export function pickText(text: BiText | undefined, locale: Locale): string {
  if (!text) return '';
  return text[locale] || text.en;
}
