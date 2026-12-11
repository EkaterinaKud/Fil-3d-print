const components = document.querySelectorAll('[data-component]');
const diagnostics = document.querySelector('[data-diagnostics]');

console.log('FIL: найдено компонентов:', components.length);
diagnostics.textContent = `JavaScript подключён. Компонентов: ${components.length}.`;
