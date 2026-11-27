export function textareaLengthError(remaining: number) {
  return remaining < 0 ? `${-remaining}文字超過しています。` : undefined;
}

export function textareaCounterAnnouncement(remaining: number) {
  return {
    exceeded: remaining < 0,
    text: remaining < 0 ? `${-remaining}文字超過` : `残り${remaining}文字`,
    delay: remaining < 0 ? 0 : Math.max(1, Math.log10(Math.max(1, remaining))) * 1000,
  };
}
