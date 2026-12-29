'use client';

import React, { useEffect, useRef } from 'react';

import { PaymentQueryParams } from 'app/thank-you/page';
import { useMutation } from '@apollo/client';
import { POST_PAYMENT_STATUS } from 'graphql/mutations';
import OrderSummary from './OrderSummary';
import PaymentFailed from './PaymentFailed';
import { clearCheckoutDraft } from 'lib/checkoutDraft';
import CardSkeleton from 'components/skaletons/card-skaleton';
import Shipping from './Shipping';
import { openDB } from 'utils/indexedDB';
import { ORDERS_PROD } from 'types/OrdersProd';

const ThankYouComp: React.FC<{
  extractedParams: PaymentQueryParams;
  failedStatus?: string;
  failedField?: string;
}> = ({ extractedParams, failedStatus, failedField }) => {
  const hasRun = useRef(false);
  const [postPaymentStatus, { data, loading, error }] =
    useMutation(POST_PAYMENT_STATUS);

  const handlePurchaseClick = () => {
    pushToDataLayer({
      event: 'purchase_Completed',
      ecommerce: {
        transaction_id: data?.postpaymentStatus?.orderId,
        value: data?.postpaymentStatus?.totalPrice,
        currency: 'AED',
        items: data.postpaymentStatus.products.map((val: ORDERS_PROD) => ({
          item_name: val.name,
          item_id: val?.id,
          price: val.price,
          quantity: val.requiredBoxes
        }))
      }
    });
  };

  const waitForTx = (tx: IDBTransaction): Promise<void> => {
    return new Promise((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  };

  const paymentHandler = async () => {
    if (hasRun.current || !extractedParams.success) return;
    hasRun.current = true;

    try {
      await postPaymentStatus({
        variables: { postpaymentStatus: extractedParams }
      });

      handlePurchaseClick();
    } catch (err) {
      console.error('Payment handler failed:', err);
      hasRun.current = false;
    }
  };

  useEffect(() => {
    const clearCart = async () => {
      try {
        const db = await openDB();

        if (data.postpaymentStatus.isfreesample) {
          const freeTx = db.transaction('freeSample', 'readwrite');
          freeTx.objectStore('freeSample').clear();
          await waitForTx(freeTx);
          window.dispatchEvent(new Event('freeSampleUpdated'));
        } else {
          const cartTx = db.transaction('cart', 'readwrite');
          cartTx.objectStore('cart').clear();
          await waitForTx(cartTx);
          window.dispatchEvent(new Event('cartUpdated'));
        }
      } catch (error) {
        console.error('Error clearing cart:', error);
      }
    };

    if (data) {
      clearCheckoutDraft();
      clearCart();
    }
  }, [data]);

  //eslint-disable-next-line
  const pushToDataLayer = (data: Record<string, any>) => {
    if (typeof window !== 'undefined' && window.dataLayer) {
      window.dataLayer.push(data);
    }
  };

  useEffect(() => {
    paymentHandler();
  }, []);

  return loading ? (
    <CardSkeleton length={3} />
  ) : error || !extractedParams.success ? (
    <PaymentFailed
      status={extractedParams.success ? undefined : failedStatus}
      field={failedField}
      orderId={extractedParams.orderId}
    />
  ) : (
    data && (
      <div className="max-w-3xl mx-auto px-4 py-6 sm:py-8 font-inter">
        <h1 className="text-2xl sm:text-[40px] font-bold text-center text-black tracking-wide">
          THANK YOU!
        </h1>
        <p className="text-center mt-3 text-[15px] text-black max-w-2xl mx-auto leading-relaxed">
          Say thanks, confirm the payment, provide the order ID and mention that
          the order confirmation email has been sent.
        </p>
        <Shipping />
        <OrderSummary data={data} />
      </div>
    )
  );
};

export default ThankYouComp;
