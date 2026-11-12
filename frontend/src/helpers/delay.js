// a simple delay function used to test the UI's loading states
export function delay(time) {
  return new Promise((acc, rej) => {
    setTimeout(() => acc(), time);
  });
}