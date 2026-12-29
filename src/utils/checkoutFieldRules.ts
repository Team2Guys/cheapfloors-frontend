import * as Yup from 'yup';
import { isValidPhoneNumber } from 'react-phone-number-input';
import { isGoogleMapsLink } from 'lib/deliveryLocation';
import {
  OTHER_AREA,
  addressProblem,
  areaProblem,
  fullNameLengthProblem,
  nameProblem
} from 'lib/checkoutFields';

type Check = (
  _value: string | undefined,
  _form: Record<string, string | undefined>
) => string | null;

const text = (required: string, check: Check) =>
  Yup.string()
    .trim()
    .required(required)
    .test('payment-page', function (value) {
      const message = check(value, this.parent);
      return message ? this.createError({ message }) : true;
    });

// The delivery details both checkouts collect. lib/checkoutFields.ts holds
// what the payment page accepts and the wording of each error.
export const checkoutFieldRules = {
  firstName: text('First Name is required', (value) =>
    nameProblem('First Name', value)
  ),
  lastName: text(
    'Last Name is required',
    (value, form) =>
      nameProblem('Last Name', value) ??
      fullNameLengthProblem(form.firstName, value)
  ),
  email: Yup.string()
    .trim()
    .required('Email is required')
    .matches(
      /^[^\s@,;]+@[^\s@,;]+\.[A-Za-z]{2,}$/,
      'Email is not complete. It should look like name@example.com'
    )
    .email('Email is not valid. It should look like name@example.com'),
  phone: text('Phone number is required', (value) =>
    !value || isValidPhoneNumber(value)
      ? null
      : 'Phone number is not complete or not valid. Example: +971 50 123 4567'
  ),
  country: Yup.string().required('Country is required'),
  emirate: Yup.string().required('Emirate is required'),
  city: Yup.string().required('Area is required'),
  // Only asked for when the area is not in the list.
  otherCity: Yup.string().when('city', {
    is: OTHER_AREA,
    then: () => text('Please type your area', (value) => areaProblem(value))
  }),
  address: text('Address is required', (value) => addressProblem(value)),
  // Optional, but when filled in it must be a Google Maps link.
  deliveryLocation: Yup.string().test(
    'google-maps-link',
    'Please paste a Google Maps link, or use the current location button',
    (value) => !value?.trim() || isGoogleMapsLink(value)
  )
};
