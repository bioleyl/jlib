import * as v from 'valibot';

export const Order = v.object({
  customer: v.pipe(v.string(), v.minLength(1, 'Enter the customer.')),
  total: v.pipe(
    v.number('Enter the total.'),
    v.gtValue(0, 'The total is more than 0.')
  ),
});
