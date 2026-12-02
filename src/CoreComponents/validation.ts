const phoneRegex = /^[6-9]\d{9}$/;
const gmailRegex = /^[a-zA-Z0-9._%+-]+@gmail\.com$/;
const fullnameRegex = /^[a-zA-Z\s]+$/;

export const isValidIdentifier = (value: string): boolean => {
  const input = value.trim();

  return (
    phoneRegex.test(input) ||
    gmailRegex.test(input) ||
    fullnameRegex.test(input)
  );
};

export const isValidPhoneNumber = (value: string): boolean => {
  return phoneRegex.test(value.trim());
};

export const isValidGmail = (value: string): boolean => {
  return gmailRegex.test(value.trim());
};

export const isValidFullname = (value: string): boolean => {
  return fullnameRegex.test(value.trim());
};

export const validationMessages = {
  requiredName: "Enter your full name.",
  invalidFullname: "Enter a valid full name.",

  requiredEmail: "Enter your email address.",
  invalidEmail: "Enter a valid Gmail address.",

  requiredPhone: "Enter your mobile number.",
  invalidPhone: "Enter a valid 10-digit mobile number.",

  invalidDetails: "Enter valid details.",
};