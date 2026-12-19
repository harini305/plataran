// Every Reserve, Inquire and Plan button calls enquire(): the enquiry card in #reserve fills itself in.
export const ENQUIRE = 'plataran:enquire';
export function enquire(detail) {
  window.dispatchEvent(new CustomEvent(ENQUIRE, { detail }));
}
