import { type } from 'arktype';

export const Order = type({
  customer: type('string > 0').configure({ message: 'Enter the customer.' }),
  total: type('number > 0').configure({ message: 'Enter a total above 0.' }),
});
