const math = require('mathjs');

function integrate(f, a, b, n) {
    let h = (b - a) / n;
    let sum = f(a) + f(b);
    for (let i = 1; i < n; i += 2) sum += 4 * f(a + i * h);
    for (let i = 2; i < n - 1; i += 2) sum += 2 * f(a + i * h);
    return sum * h / 3;
}

const pi = Math.PI;

const i1 = integrate(x => (Math.pow(x, 3) / 9) * Math.sqrt(1 + (Math.pow(x, 4) / 9)), 0, 2, 1000000);
const i2 = integrate(x => x === 0 ? 1 : Math.sin(x) / x, 0, pi / 2, 1000000);
const i3 = integrate(x => Math.sin(x * x), 0, pi / 2, 1000000);
const i4 = (2 / Math.sqrt(pi)) * integrate(x => Math.exp(-x * x), 0, 1, 1000000);
const i5 = integrate(x => Math.sqrt(1 + Math.pow(x, 4)), 0, 2, 1000000);

console.log("1:", i1);
console.log("2:", i2);
console.log("3:", i3);
console.log("4:", i4);
console.log("5:", i5);
