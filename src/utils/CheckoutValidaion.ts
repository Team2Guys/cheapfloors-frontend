import * as Yup from 'yup';
import { isGoogleMapsLink } from 'lib/deliveryLocation';

export const checkoutValidationSchema = Yup.object().shape({
  firstName: Yup.string().required('First Name is required'),
  lastName: Yup.string().required('Last Name is required'),
  email: Yup.string().email('Invalid email').required('Email is required'),
  phone: Yup.string().required('Phone number is required'),
  country: Yup.string().required('Country is required'),
  emirate: Yup.string().required('Emirate is required'),
  city: Yup.string().required('City is required'),
  address: Yup.string().required('Address is required'),
  // Optional, but when filled in it must be a Google Maps link.
  deliveryLocation: Yup.string().test(
    'google-maps-link',
    'Please paste a Google Maps link, or use the current location button',
    (value) => !value?.trim() || isGoogleMapsLink(value)
  ),
  terms: Yup.boolean()
    .oneOf([true], 'You must accept the terms and conditions')
    .required('Required')
});
