export function openModal({
  time,
  message,
  status,
  title = "",
  titleEl,
  containerEl,
  messageEl,
  modalEl,
  modalTimeMessage
}) {
  setTimeout(() => {
    closeModal(modalEl, containerEl);
  }, time);
  modalEl.classList.add("is-open");
  document.body.classList.add("lock-scroll");

  containerEl.querySelector("svg")?.remove();

  switch (status) {
    case "success":
      containerEl.insertAdjacentHTML("afterbegin", successIcon);
      break;
    case "error":
      containerEl.insertAdjacentHTML("afterbegin", errorIcon);
      break;
    case "warning":
      containerEl.insertAdjacentHTML("afterbegin", warningIcon);
      break;
  }
  titleEl.textContent = title;
  messageEl.textContent = message;
  modalTimeMessage.textContent = `Модальное окно закроется через ${(time / 1000)} ${(time > 4000 ? "секунд" : "секунды")}`
  containerEl.dataset.status = status;
}

function closeModal(modalEl, containerEl) {
  modalEl.classList.remove("is-open");
  document.body.classList.remove("lock-scroll");
containerEl.querySelector("svg")?.remove();
}

const errorIcon = `
  <svg width="70" height="70" viewBox="0 0 40 40" fill="none" aria-hidden="true">
    <path
      d="M20 9V23"
      stroke="currentColor"
      stroke-width="4"
      stroke-linecap="round"
    />
    <circle cx="20" cy="31" r="2.5" fill="currentColor" />
  </svg>
`;

const warningIcon = `
  <svg width="70" height="70" viewBox="0 0 40 40" fill="none" aria-hidden="true">
    <path
      d="M20 5L37 34H3L20 5Z"
      stroke="currentColor"
      stroke-width="3"
      stroke-linejoin="round"
    />
    <path
      d="M20 16V23"
      stroke="currentColor"
      stroke-width="3"
      stroke-linecap="round"
    />
    <circle cx="20" cy="28" r="1.5" fill="currentColor" />
  </svg>
`;
const successIcon = `
  <svg width="70" height="70" viewBox="0 0 40 40" fill="none" aria-hidden="true">
    <path
      d="M8 21L16 29L32 12"
      stroke="currentColor"
      stroke-width="4"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
`;