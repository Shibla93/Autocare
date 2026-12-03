import Swal from "sweetalert2";

const CONFIRM_BUTTON_COLOR = "#2563eb";

export const showSuccess = async (message: string): Promise<void> => {
  await Swal.fire({
    icon: "success",
    title: "Success",
    text: message,
    confirmButtonColor: CONFIRM_BUTTON_COLOR,
    timer: 2500,
    timerProgressBar: true,
  });
};

export const showError = async (message: string): Promise<void> => {
  await Swal.fire({
    icon: "error",
    title: "Something went wrong",
    text: message,
    confirmButtonColor: CONFIRM_BUTTON_COLOR,
  });
};