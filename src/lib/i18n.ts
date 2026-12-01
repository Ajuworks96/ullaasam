import type { BiText, BookingStatus, Locale } from './types';

export const STATUS_LABELS: Record<BookingStatus, BiText> = {
  pending: { en: 'Pending', ml: 'പരിശോധനയിൽ' },
  confirmed: { en: 'Confirmed', ml: 'സ്ഥിരീകരിച്ചു' },
  driver_assigned: { en: 'Driver Assigned', ml: 'ഡ്രൈവർ തയ്യാർ' },
  picked_up: { en: 'Picked Up', ml: 'പിക്കപ്പ് കഴിഞ്ഞു' },
  exploring: { en: 'Exploring Calicut', ml: 'കോഴിക്കോട് യാത്രയിൽ' },
  completed: { en: 'Completed', ml: 'പൂർത്തിയായി' },
  cancelled: { en: 'Cancelled', ml: 'റദ്ദാക്കി' },
};

const DICTIONARY = {
  brandName: { en: 'Ullaasam', ml: 'ഉല്ലാസം' },
  brandSub: { en: 'Calicut • Kerala', ml: 'കോഴിക്കോട് • കേരളം' },
  navExplore: { en: 'Explore', ml: 'കാണാം' },
  navPlan: { en: 'Plan', ml: 'പ്ലാൻ' },
  navTrips: { en: 'Passes', ml: 'യാത്രകൾ' },
  navAdmin: { en: 'Operator', ml: 'ഓപ്പറേറ്റർ' },
  heroOverline: { en: 'KOZHIKODE • KERALA', ml: 'കോഴിക്കോട് • കേരളം' },
  heroTitle: {
    en: 'Effortless Calicut journeys, from bike to luxury coach.',
    ml: 'ഒരാൾ മുതൽ കോളേജ് ടൂർ വരെ — ലളിതവും മനോഹരവുമായ കോഴിക്കോട് യാത്ര.',
  },
  heroDesc: {
    en: 'Doorstep pickup anywhere in Kerala, authentic Malabar food, and handpicked stays in one minimal booking.',
    ml: 'കേരളത്തിലെവിടെ നിന്നും പിക്കപ്പ്, മലബാർ ഭക്ഷണം, മികച്ച താമസം എന്നിവ ഒന്നിച്ചൊരു പാക്കേജിൽ.',
  },
  comingFrom: { en: 'Pickup District / Hub in Kerala', ml: 'എവിടെ നിന്നാണ് പിക്കപ്പ്?' },
  tripProfile: { en: 'Traveler Profile', ml: 'യാത്രാ വിഭാഗം' },
  howManyPax: { en: 'Guests', ml: 'യാത്രക്കാർ' },
  howManyDays: { en: 'Duration', ml: 'ദിവസം' },
  launchPlanner: { en: 'Customize Package', ml: 'പ്ലാൻ ചെയ്യാം' },
  readyPackages: { en: 'Curated Journeys', ml: 'തിരഞ്ഞെടുത്ത പാക്കേജുകൾ' },
  fleetPreviewTitle: { en: 'Fleet — Bike to Bus', ml: 'വാഹനങ്ങൾ — ബൈക്ക് മുതൽ ബസ് വരെ' },
  topSpotsTitle: { en: 'Calicut Highlights', ml: 'കോഴിക്കോടൻ ഇടങ്ങൾ' },
  foodHighlightTitle: { en: 'Malabar Dining & Stays', ml: 'മലബാർ ഭക്ഷണവും താമസവും' },
  foodHighlightDesc: {
    en: 'Kozhikode Dum Biryani, flaky Parotta, Sulaimani tea, and fresh SM Street Halwa alongside calm stays.',
    ml: 'കോഴിക്കോടൻ ദം ബിരിയാണി, പൊറോട്ട, സുലൈമാനി ചായ, മിഠായിത്തെരുവ് ഹൽവ & മികച്ച താമസ സൗകര്യം.',
  },
  stepRoute: { en: '1. Route', ml: '1. റൂട്ട്' },
  stepVehicle: { en: '2. Ride', ml: '2. വാഹനം' },
  stepFoodStay: { en: '3. Stay & Food', ml: '3. സ്റ്റേ & ഫുഡ്' },
  stepConfirm: { en: '4. Confirm', ml: '4. ബുക്ക്' },
  pickupAddressLabel: { en: 'Exact Pickup Address / College / Station', ml: 'കൃത്യമായ പിക്കപ്പ് സ്ഥലം' },
  dropAddressLabel: { en: 'Return Drop Location', ml: 'തിരികെ ഇറക്കേണ്ട സ്ഥലം' },
  sameAsPickup: { en: 'Drop back at same pickup point', ml: 'തിരികെ പിക്കപ്പ് സ്ഥലത്ത് തന്നെ ഇറക്കുക' },
  startDateLabel: { en: 'Start Date', ml: 'തീയതി' },
  pickupTimeLabel: { en: 'Time', ml: 'സമയം' },
  nightsLabel: { en: 'Nights', ml: 'രാത്രി' },
  recommendedBadge: { en: 'Best fit', ml: 'അനുയോജ്യം' },
  unitsLabel: { en: 'Number of Bikes', ml: 'ബൈക്കുകളുടെ എണ്ണം' },
  foodLine: { en: 'Dining Plan', ml: 'ഭക്ഷണം' },
  stayLine: { en: 'Stay', ml: 'താമസം' },
  contactDetails: { en: 'Guest / Coordinator Details', ml: 'യാത്രക്കാരന്റെ വിവരങ്ങൾ' },
  fullName: { en: 'Full Name', ml: 'പേര്' },
  phoneNumber: { en: 'Mobile / WhatsApp', ml: 'മൊബൈൽ നമ്പർ' },
  orgName: { en: 'Family / College / Company', ml: 'കുടുംബം / കോളേജ് / കമ്പനി' },
  specialNotes: { en: 'Special Requests (Optional)', ml: 'പ്രത്യേക നിർദ്ദേശങ്ങൾ' },
  priceSummary: { en: 'Complete Package Breakdown', ml: 'സമ്പൂർണ്ണ നിരക്ക് വിവരണം' },
  pickupDropLine: { en: 'Pickup & Return Drop', ml: 'പിക്കപ്പ് & റിട്ടേൺ ഡ്രോപ്പ്' },
  localTravelLine: { en: 'Calicut Sightseeing Ride', ml: 'കോഴിക്കോട് യാത്ര' },
  spotsLine: { en: 'Passes & Add-ons', ml: 'ടിക്കറ്റുകൾ & ആഡ്-ഓൺ' },
  discountLine: { en: 'Group Savings', ml: 'ഗ്രൂപ്പ് ഡിസ്‌കൗണ്ട്' },
  totalPackage: { en: 'Total Package', ml: 'ആകെ തുക' },
  perPerson: { en: 'person', ml: 'ആൾ' },
  confirmBookingBtn: { en: 'Reserve Package', ml: 'ബുക്ക് ചെയ്യുക' },
  nextStep: { en: 'Continue', ml: 'അടുത്തത്' },
  prevStep: { en: 'Back', ml: 'പുറകോട്ട്' },
  tripsTitle: { en: 'Digital Boarding Passes', ml: 'എന്റെ യാത്രാ പാസുകൾ' },
  searchBookingsPlaceholder: { en: 'Search Booking ID, Name or Pickup...', ml: 'ബുക്കിംഗ് ഐഡി, പേര് തിരയുക...' },
  pickupOtp: { en: 'Boarding OTP', ml: 'ബോർഡിംഗ് OTP' },
  cancelTrip: { en: 'Cancel', ml: 'റദ്ദാക്കുക' },
  adminTitle: { en: 'Operator Control', ml: 'ഓപ്പറേറ്റർ ഡാഷ്ബോർഡ്' },
} as const;

export type DictKey = keyof typeof DICTIONARY;

export function translate(key: DictKey, locale: Locale): string {
  return DICTIONARY[key][locale];
}

export function pickText(text: BiText | undefined, locale: Locale): string {
  if (!text) return '';
  return text[locale] || text.en;
}
