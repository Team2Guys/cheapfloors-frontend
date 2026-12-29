'use client';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { lastCheckoutPath } from 'lib/checkoutDraft';

interface PaymentFailedProps {
  /** CCAvenue's answer, from the return link. */
  status?: string;
  /** The billing field it did not accept, when it named one. */
  field?: string;
  orderId?: string;
}

const FIELD_LABELS: Record<string, string> = {
  name: 'First Name or Last Name',
  address: 'Address',
  city: 'Area',
  state: 'Emirate',
  country: 'Country',
  tel: 'Phone number',
  email: 'Email'
};

// The link can be edited by anyone, so it only ever picks one of these texts;
// nothing from it is printed as it came.
const reasonFor = (status = '', field = '') => {
  const label = Object.hasOwn(FIELD_LABELS, field) ? FIELD_LABELS[field] : null;
  switch (status.toLowerCase()) {
    case 'invalid':
      return {
        title: 'Your details were not accepted',
        text: label
          ? `The payment page did not accept what was entered in ${label}. Your card was not charged. Please go back, correct it and pay again.`
          : 'The payment page did not accept one of the details entered at checkout. Your card was not charged. Please go back, check your name, area, address and phone number, and pay again.'
      };
    case 'aborted':
      return {
        title: 'Payment was cancelled',
        text: 'The payment was cancelled before it finished. Your items are still in your cart, so you can go back and pay whenever you are ready.'
      };
    case 'failure':
      return {
        title: 'Payment was declined',
        text: 'Your bank or card provider did not approve this payment. Please check the card details and balance, try another card, or contact your bank.'
      };
    default:
      return {
        title: 'Payment Unsuccessful',
        text: 'Your payment was not completed. Please try again or contact our support team for assistance.'
      };
  }
};

const PaymentFailed = ({ status, field, orderId }: PaymentFailedProps) => {
  const [checkoutPath, setCheckoutPath] = useState('/checkout');
  useEffect(() => setCheckoutPath(lastCheckoutPath()), []);
  const { title, text } = reasonFor(status, field);

  return (
    <div className="flex justify-center my-20 px-4">
      <div className="w-full max-w-md">
        <div className="border-b-4 border-red shadow-lg p-8 sm:p-12 text-center flex flex-col items-center">
          <Image src="/assets/remove.webp" alt="" height={50} width={50} />
          <h2 className="text-2xl md:text-4xl font-bold mt-2 mb-3">{title}</h2>
          <p className="text-lg text-gray-700 font-medium">{text}</p>
          {orderId && /^CF\d{1,10}$/.test(orderId) && (
            <p className="mt-3 text-14 text-gray-500">
              Reference if you contact us: {orderId}
            </p>
          )}
          <Link
            href={checkoutPath}
            className="mt-6 w-full bg-primary text-black font-semibold rounded-md p-3"
          >
            Go back to checkout
          </Link>
        </div>
      </div>
    </div>
  );
};

export default PaymentFailed;
