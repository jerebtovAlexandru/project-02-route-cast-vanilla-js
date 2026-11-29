import Swal from "sweetalert2";

 export function showError(error, title = "Ошибка") {
  Swal.fire({
    icon: "error",
    title,
    text:
      error instanceof Error ? error.message : "Произошла неизвестная ошибка",
    confirmButtonText: "Понятно",
  });
}