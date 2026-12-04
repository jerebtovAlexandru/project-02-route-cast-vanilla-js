
import Swal from "sweetalert2";

export function showLoading(
  title = "Загрузка",
  text = "Пожалуйста, подождите...",
) {
  Swal.fire({
    title,
    text,
    allowOutsideClick: false,
    allowEscapeKey: false,
    showConfirmButton: false,
    showCloseButton: false,
    didOpen: () => {
      Swal.showLoading();
    },
  });
}

export function showSuccess(
  title = "Готово",
  text = "Операция успешно выполнена",
) {
  return Swal.fire({
    icon: "success",
    title,
    text,
    showConfirmButton: false,
    showCloseButton: true,
    allowOutsideClick: false,
  });
}

export function showError(error, title = "Ошибка") {
  return Swal.fire({
    icon: "error",
    title,
    text:
      error instanceof Error
        ? error.message
        : "Произошла неизвестная ошибка",
    confirmButtonText: "Понятно",
    showCloseButton: true,
  });
}

export function closeNotification() {
  Swal.close();
}
