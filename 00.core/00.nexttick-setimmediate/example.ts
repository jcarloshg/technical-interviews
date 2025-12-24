// Example demonstrating process.nextTick() vs setImmediate()

console.log('Start');

process.nextTick(() => {
  console.log('process.nextTick callback');
});

setImmediate(() => {
  console.log('setImmediate callback');
});

console.log('End');

// Output order:
// Start
// End
// process.nextTick callback
// setImmediate callback
