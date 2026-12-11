import type { PersonalData } from '../types/account';
import { normalizeEmail, validateContactPhone, validateEmail } from './authValidation';

export function cleanPersonalData(data: PersonalData): PersonalData {
  return {
    firstName: data.firstName.trim(),
    middleName: data.middleName.trim(),
    lastName: data.lastName.trim(),
    secondLastName: data.secondLastName.trim(),
    email: normalizeEmail(data.email),
    phone: data.phone.trim(),
  };
}

export function validatePersonalData(data: PersonalData): string | null {
  const clean = cleanPersonalData(data);
  if (clean.firstName.length < 2) return 'Escribe tu primer nombre.';
  if (clean.lastName.length < 2) return 'Escribe tu primer apellido.';
  return validateEmail(clean.email) ?? validateContactPhone(clean.phone);
}
