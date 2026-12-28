import { z } from 'zod';

import { Order as ArktypeOrder } from '../site/src/docs/forms/demos/schemas/arktype';
import { Order as ValibotOrder } from '../site/src/docs/forms/demos/schemas/valibot';
import { checkForm } from '../src/index';

declare const form: HTMLFormElement;
declare const signal: AbortSignal;

const Order = z.object({ customer: z.string(), due: z.string().transform((text) => new Date(text)) });

// What `submit` takes is what the schema gives: its transforms are applied.
const check = checkForm(form, {
  schema: Order,
  signal,
  submit: (order, own) => {
    own.showErrors({ customer: 'No such customer.' });
    const due: Date = order.due;
    // @ts-expect-error: no such answer in the schema
    return void [due, order.total];
  },
});

check.showErrors({ customer: 'No such customer.' });
// @ts-expect-error: not a name of the schema
check.showErrors({ total: 'Too much.' });

// Without a schema, the values are not known.
checkForm(form, {
  signal,
  submit: (values) => {
    // @ts-expect-error: unknown until checked
    const customer: string = values.customer;
    return void customer;
  },
}).showErrors({ anything: 'Wrong.' });

// The same with the schema of another library.
checkForm(form, {
  schema: ValibotOrder,
  signal,
  submit: (order) => {
    const total: number = order.total;
    // @ts-expect-error: no such answer in the schema
    return void [total, order.due];
  },
});
checkForm(form, {
  schema: ArktypeOrder,
  signal,
  submit: (order) => {
    const customer: string = order.customer;
    // @ts-expect-error: no such answer in the schema
    return void [customer, order.due];
  },
});

// What `submit` returns is free: a component tells its parent there, and an event's `emit` returns a boolean.
declare const emit: (order: z.output<typeof Order>) => boolean;
checkForm(form, { schema: Order, signal, submit: (order) => emit(order) });
