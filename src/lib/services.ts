/** The service cards filled in under Website content, in order. */
export const services = (c: Record<string, string>) =>
  [1, 2, 3, 4, 5].filter((n) => c[`tier${n}_name`]).map((n) => ({
    name: c[`tier${n}_name`], text: c[`tier${n}_text`], price: c[`tier${n}_price`],
  }));
