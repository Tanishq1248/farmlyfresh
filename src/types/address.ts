/**
 * Indian Address Types
 * Supports Pune areas and general Indian address format
 */

export interface IndianAddress {
  id?: string;
  fullName: string;
  phone: string;
  area: string; // Locality/Area name (e.g., Baner, Koregaon Park, Kalyani Nagar)
  buildingNumber: string; // House no., Building name
  street: string; // Street/Road name
  city: string; // City (default: Pune)
  state: string; // State (default: Maharashtra)
  postalCode: string; // PIN code
  isDefault?: boolean;
  latitude?: number;
  longitude?: number;
}

export interface FormattedAddress {
  short: string; // Single line for display
  full: string; // Multi-line formatted address
  raw: IndianAddress; // Raw data
}

export const PUNE_AREAS = [
  'Aundh',
  'Baner',
  'Bavdhan',
  'Bhosari',
  'Camp',
  'Katraj',
  'Kalyani Nagar',
  'Kharadi',
  'Koregaon Park',
  'Model Colony',
  'Paud Road',
  'Sadashiv Peth',
  'Sangamwadi',
  'Shivajinagar',
  'Viman Nagar',
  'Wanowrie',
  'Warje',
  'Yerawada',
  'Other'
];

export const INDIAN_STATES = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal'
];

/**
 * Format Indian address for display
 */
export const formatIndianAddress = (address: IndianAddress): FormattedAddress => {
  const short = `${address.buildingNumber}, ${address.street}, ${address.area}`;
  const full = `${address.buildingNumber}, ${address.street}\n${address.area}, ${address.city} - ${address.postalCode}\n${address.state}`;
  
  return {
    short,
    full,
    raw: address
  };
};

/**
 * Validate Indian address
 */
export const validateIndianAddress = (address: Partial<IndianAddress>): { valid: boolean; errors: string[] } => {
  const errors: string[] = [];

  if (!address.fullName?.trim()) errors.push('Full name is required');
  if (!address.phone?.trim()) errors.push('Phone number is required');
  if (address.phone && !/^[6-9]\d{9}$/.test(address.phone.replace(/\D/g, ''))) {
    errors.push('Invalid Indian phone number (should be 10 digits, starting with 6-9)');
  }
  if (!address.area?.trim()) errors.push('Area/Locality is required');
  if (!address.buildingNumber?.trim()) errors.push('Building number/House no. is required');
  if (!address.street?.trim()) errors.push('Street/Road name is required');
  if (!address.city?.trim()) errors.push('City is required');
  if (!address.state?.trim()) errors.push('State is required');
  if (!address.postalCode?.trim()) errors.push('PIN code is required');
  if (address.postalCode && !/^\d{6}$/.test(address.postalCode.replace(/\D/g, ''))) {
    errors.push('Invalid PIN code (should be 6 digits)');
  }

  return {
    valid: errors.length === 0,
    errors
  };
};

export default IndianAddress;
