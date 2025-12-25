import { clsx } from "clsx";
import { twMerge } from "tailwind-merge"

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export const applicantSchema = {
  organization: {
    label:
      'Name of Department / Organization / Company / Association / Chamber',
    type: 'text',
    required: true,
    maxLength: 150,
    placeholder: 'e.g. Ministry of Commerce',
  },
  full_name: {
    label: 'Name of Focal Person',
    type: 'text',
    required: true,
    maxLength: 100,
  },
  designation: {
    label: 'Designation',
    type: 'text',
    required: true,
    maxLength: 100,
  },
  contact_number: {
    label: 'Contact No. (Mobile / Landline)',
    type: 'tel',
    required: true,
    pattern: '^[0-9+\\- ]{7,20}$',
  },
  office_address: {
    label: 'Office Address',
    type: 'textarea',
    required: true,
    maxLength: 300,
  },
  email: {
    label: 'Email Address',
    type: 'email',
    required: true,
  },
  password: {
    label: 'Password',
    type: 'password',
    required: true,
  },
};