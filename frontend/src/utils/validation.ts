/**
 * Validation utilities
 * DOB validation (>=16 years) and media limits
 */

export const validateDOB = (dateOfBirth: Date): { isValid: boolean; error?: string } => {
  if (!dateOfBirth) {
    return { isValid: false, error: 'Date of birth is required' };
  }

  const today = new Date();
  const age = today.getFullYear() - dateOfBirth.getFullYear();
  const monthDiff = today.getMonth() - dateOfBirth.getMonth();
  const dayDiff = today.getDate() - dateOfBirth.getDate();

  const actualAge = monthDiff < 0 || (monthDiff === 0 && dayDiff < 0) ? age - 1 : age;

  if (actualAge < 16) {
    return { isValid: false, error: 'You must be at least 16 years old' };
  }

  return { isValid: true };
};

export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validatePhone = (phone: string): boolean => {
  const phoneRegex = /^[\d\s\-\+\(\)]+$/;
  return phoneRegex.test(phone) && phone.replace(/\D/g, '').length >= 10;
};

export const validateMediaLimits = (
  imageCount: number,
  videoCount: number,
  maxImages: number = 10,
  maxVideos: number = 5
): { isValid: boolean; error?: string } => {
  if (imageCount > maxImages) {
    return { isValid: false, error: `Maximum ${maxImages} images allowed` };
  }
  if (videoCount > maxVideos) {
    return { isValid: false, error: `Maximum ${maxVideos} videos allowed` };
  }
  return { isValid: true };
};

