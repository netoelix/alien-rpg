export const assetFamily = (category) => (name, w, h, shapes) => ({
  name, w, h, category, shapes,
});

export const symbolFamily = (category) => (name, w, h, ...shapes) => ({
  category, name, w, h, shapes,
});
