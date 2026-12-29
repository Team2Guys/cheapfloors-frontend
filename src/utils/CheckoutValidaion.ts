import * as Yup from 'yup';
import { checkoutFieldRules } from 'utils/checkoutFieldRules';

export const checkoutValidationSchema = Yup.object().shape({
  ...checkoutFieldRules,
  terms: Yup.boolean()
    .oneOf([true], 'You must accept the terms and conditions')
    .required('Required')
});
