export function delay(time) {
  return new Promise((acc, rej) => {
    setTimeout(() => acc(), time);
  });
}