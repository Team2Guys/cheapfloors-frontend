import * as Yup from 'yup';
import { checkoutFieldRules } from 'utils/checkoutFieldRules';

export const freeSampleCheckoutValidationSchema =
  Yup.object().shape(checkoutFieldRules);
